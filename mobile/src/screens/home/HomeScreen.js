import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  Modal,
  TextInput,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import useAuth from '../../hooks/useAuth';
import useBooking from '../../hooks/useBooking';
import useTheme from '../../hooks/useTheme';
import useWishlistStore from '../../store/wishlistStore';
import artistService from '../../services/artist.service';
import {
  TOP_HOSTS,
  UPCOMING_WELCOMES,
  ARTIST_CATEGORIES,
  AI_PROMPTS,
} from '../../data/welcomeCatalog';
import { WELCOME_CATEGORIES } from '../../data/categoriesData';
import { WORK_GALLERY_ITEMS } from '../../data/workGalleryData';
import CategoryGridTile from '../../components/home/CategoryGridTile';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { loadStaticData, packages, setBookingField } = useBooking();
  const { theme, isDark } = useTheme();
  const { colors } = theme;
  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const insets = useSafeAreaInsets();

  // Interactive modal states
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResult, setAiResult] = useState(AI_PROMPTS[0].recommendation);

  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(true);

  const [selectedHost, setSelectedHost] = useState(null);
  const [allHostsModalVisible, setAllHostsModalVisible] = useState(false);
  const [hostCategory, setHostCategory] = useState('all');

  const [selectedWelcome, setSelectedWelcome] = useState(null);
  const [allWelcomesModalVisible, setAllWelcomesModalVisible] = useState(false);
  const [liveHosts, setLiveHosts] = useState([]);

  const aiPulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadStaticData();
    artistService
      .getPublicArtists()
      .then((list) => setLiveHosts(list))
      .catch(() => {});
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(aiPulseAnim, {
          toValue: 1.08,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(aiPulseAnim, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const startBooking = (prefillNotes = '') => {
    if (prefillNotes) {
      setBookingField('specialInstructions', prefillNotes);
    }
    navigation.navigate('BookingWizard', { screen: 'BookingFlow' });
  };

  const handleAskAI = (customText) => {
    const query = (customText ?? aiQuery).trim().toLowerCase();
    if (!query) {
      setAiResult(AI_PROMPTS[0].recommendation);
      return;
    }
    if (query.includes('corporate') || query.includes('emcee') || query.includes('band')) {
      setAiResult(AI_PROMPTS[2].recommendation);
    } else if (query.includes('dj') || query.includes('party') || query.includes('rooftop')) {
      setAiResult(AI_PROMPTS[1].recommendation);
    } else {
      setAiResult({
        title: 'Custom Live Welcome Experience',
        packageHint: 'Grand Indian',
        themeHint: 'Traditional',
        hostName: 'Aarav Mehta',
        estimatedPrice: '₹16,500',
        summary: `Tailored welcome for "${customText ?? aiQuery}" with verified Live101-style artist, traditional greeting, and dedicated host.`,
      });
    }
  };

  const allHosts = useMemo(() => [...liveHosts, ...TOP_HOSTS], [liveHosts]);

  const filteredHosts = useMemo(() => {
    if (hostCategory === 'all') return allHosts;
    return allHosts.filter((h) => h.category === hostCategory);
  }, [hostCategory, allHosts]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { hosts: allHosts, welcomes: UPCOMING_WELCOMES };
    return {
      hosts: allHosts.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.role.toLowerCase().includes(q) ||
          h.category.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q)
      ),
      welcomes: UPCOMING_WELCOMES.filter(
        (w) =>
          w.title.toLowerCase().includes(q) ||
          w.location.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery, allHosts]);

  const featuredWelcome = UPCOMING_WELCOMES[0];

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 10,
            paddingBottom: insets.bottom + 110,
          },
        ]}
      >
        {/* 1. Top Header Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => startBooking()}
            style={styles.logoWrap}
            accessibilityLabel="Namastey Book a Welcome"
          >
            <Image
              source={require('../../../assets/images/logo.png')}
              style={styles.logoImg}
            />
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.circleBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setSearchModalVisible(true)}
              activeOpacity={0.75}
            >
              <Feather name="search" size={18} color={colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.circleBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => {
                setHasUnreadNotif(false);
                setNotifModalVisible(true);
              }}
              activeOpacity={0.75}
            >
              <Feather name="bell" size={18} color={colors.textPrimary} />
              {hasUnreadNotif && <View style={styles.notifDot} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.8}
            >
              {(user?.profilePhoto?.url || user?.avatar?.trim()) ? (
                <Image
                  source={{ uri: (user?.profilePhoto?.url || user?.avatar).trim() }}
                  style={styles.headerAvatarImg}
                />
              ) : userInitials ? (
                <View style={styles.headerAvatarFallback}>
                  <Text style={styles.headerAvatarInitials}>{userInitials}</Text>
                </View>
              ) : (
                <Image source={{ uri: DEFAULT_AVATAR }} style={styles.headerAvatarImg} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Top Hosts Row */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Top Hosts</Text>
          <TouchableOpacity onPress={() => setAllHostsModalVisible(true)}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hostsScroll}
        >
          {allHosts.map((host) => (
            <TouchableOpacity
              key={host.id}
              style={styles.hostCardItem}
              onPress={() => navigation.navigate('ArtistDetail', { artist: host })}
              activeOpacity={0.8}
            >
              <View style={styles.hostAvatarWrap}>
                <Image source={{ uri: host.avatar }} style={styles.hostAvatar} />
              </View>
              <Text style={[styles.hostName, { color: colors.textPrimary }]} numberOfLines={1}>
                {host.name}
              </Text>
              <Text style={[styles.hostRole, { color: colors.textSecondary }]} numberOfLines={1}>
                {host.role}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 4. Book a Welcome — Main Core Section (below Top Hosts) */}
        <ImageBackground
          source={{
            uri: 'https://img.magnific.com/premium-photo/welcome-card-bouquet-roses-closeup_495423-135032.jpg?semt=ais_hybrid&w=740&q=80',
          }}
          style={styles.bookWelcomeMainCard}
          imageStyle={styles.bookWelcomeBgImage}
        >
          <LinearGradient
            colors={['rgba(10, 14, 26, 0.78)', 'rgba(12, 12, 16, 0.92)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bookWelcomeOverlay}
          >
            <View style={styles.bookWelcomeHeaderRow}>
              <View style={styles.bookWelcomeBadge}>
                <Ionicons name="sparkles" size={11} color="#60A5FA" />
                <Text style={styles.bookWelcomeBadgeText}>CORE EXPERIENCE</Text>
              </View>
              <Feather name="arrow-up-right" size={16} color="#D4D4DC" />
            </View>

            <Text style={styles.bookWelcomeTitle}>Book a Welcome</Text>
            <Text style={styles.bookWelcomeSub} numberOfLines={1}>
              VIP airport pickups, grand wedding entries &amp; live artists
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.occasionRow}
            >
              {['Airport VIP', 'Wedding Entry', 'Corporate Gala', 'House Party'].map(
                (occasion) => (
                  <TouchableOpacity
                    key={occasion}
                    style={styles.occasionChip}
                    onPress={() => startBooking(`Occasion: ${occasion}`)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.occasionChipText}>{occasion}</Text>
                  </TouchableOpacity>
                )
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.bookWelcomeCta}
              onPress={() => startBooking()}
              activeOpacity={0.88}
            >
              <Text style={styles.bookWelcomeCtaText}>Book a Welcome Now</Text>
              <Feather name="arrow-right" size={15} color="#000000" />
            </TouchableOpacity>
          </LinearGradient>
        </ImageBackground>

        {/* 5. Categories Grid (Live101 Style with Smooth Animation) */}
        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Explore Categories</Text>
          <View style={[styles.categoryCountBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.categoryCountText, { color: colors.primary }]}>
              {WELCOME_CATEGORIES.length} Live Acts
            </Text>
          </View>
        </View>

        <View style={styles.categoryGrid}>
          {WELCOME_CATEGORIES.map((category, index) => (
            <CategoryGridTile
              key={category.id}
              category={category}
              index={index}
              onPress={() => navigation.navigate(category.screenName)}
            />
          ))}
        </View>

        {/* 5b. Work Gallery Preview Strip */}
        <View style={[styles.sectionHeader, { marginTop: 18 }]}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Work Gallery</Text>
            <Text style={[styles.workGallerySub, { color: colors.textSecondary }]}>Recent events for our amazing clients</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('WorkGallery')}>
            <Text style={styles.seeAllText}>See All ({WORK_GALLERY_ITEMS.length})</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.workGalleryStrip}
        >
          {WORK_GALLERY_ITEMS.slice(0, 6).map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.88}
              style={[styles.workGalleryMiniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => navigation.navigate('WorkGallery')}
            >
              <Image source={{ uri: item.image }} style={styles.workGalleryMiniImg} />
              <View style={styles.workGalleryMiniBody}>
                <Text style={[styles.workGalleryMiniTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.workGalleryMiniCat} numberOfLines={1}>
                  {item.category}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 6. Upcoming Welcomes Featured Card */}
        <View style={[styles.sectionHeader, { marginTop: 18 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Upcoming Welcomes</Text>
          <TouchableOpacity onPress={() => setAllWelcomesModalVisible(true)}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.featuredCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Image source={{ uri: featuredWelcome.image }} style={styles.featuredImage} />

          <View style={styles.featuredBody}>
            <Text style={[styles.featuredTitle, { color: colors.textPrimary }]}>{featuredWelcome.title}</Text>

            <View style={styles.featuredMetaRow}>
              <View style={styles.locationRow}>
                <Feather name="map-pin" size={13} color="#8E8E98" />
                <Text style={styles.metaText}>{featuredWelcome.location}</Text>
              </View>
              <Text style={styles.metaText}>{featuredWelcome.timeLabel}</Text>
            </View>

            <TouchableOpacity
              style={styles.viewDetailsBtn}
              onPress={() => setSelectedWelcome(featuredWelcome)}
              activeOpacity={0.8}
            >
              <Text style={styles.viewDetailsText}>View Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 6. More Curated Welcomes */}
        {UPCOMING_WELCOMES.slice(1).map((item) => (
          <View key={item.id} style={[styles.featuredCard, { marginTop: 14, backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Image source={{ uri: item.image }} style={styles.featuredImageSmall} />
            <View style={styles.featuredBody}>
              <Text style={[styles.featuredTitle, { color: colors.textPrimary }]}>{item.title}</Text>
              <View style={styles.featuredMetaRow}>
                <View style={styles.locationRow}>
                  <Feather name="map-pin" size={13} color={colors.textSecondary} />
                  <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.location}</Text>
                </View>
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.timeLabel}</Text>
              </View>
              <TouchableOpacity
                style={[styles.viewDetailsBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
                onPress={() => setSelectedWelcome(item)}
                activeOpacity={0.8}
              >
                <Text style={[styles.viewDetailsText, { color: colors.textPrimary }]}>View Details</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Live Backend Packages Preview (when loaded) */}
        {packages.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Welcome Packages</Text>
              <TouchableOpacity onPress={() => startBooking()}>
                <Text style={styles.seeAllText}>Customize</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.packagesScroll}
            >
              {packages.map((pkg) => (
                <TouchableOpacity
                  key={pkg.id}
                  style={styles.pkgMiniCard}
                  onPress={() => startBooking(`Interested in ${pkg.name} welcome package`)}
                >
                  <Text style={styles.pkgMiniName} numberOfLines={1}>
                    {pkg.name}
                  </Text>
                  <Text style={styles.pkgMiniPrice}>₹{pkg.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* ==================== MODAL: AI WELCOME FINDER ==================== */}
      <Modal
        visible={aiModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAiModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="sparkles" size={18} color="#60A5FA" />
                <Text style={styles.modalTitle}>AI Welcome Finder</Text>
              </View>
              <TouchableOpacity onPress={() => setAiModalVisible(false)}>
                <Feather name="x" size={22} color="#8E8E98" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDesc}>
              Describe your guest arrival, event, or live artist vibe and we&apos;ll curate a welcome.
            </Text>

            <View style={styles.aiInputRow}>
              <TextInput
                value={aiQuery}
                onChangeText={setAiQuery}
                placeholder="e.g. Airport VIP welcome with Sufi singer..."
                placeholderTextColor="#6E6E78"
                style={styles.modalInput}
                onSubmitEditing={() => handleAskAI()}
              />
              <TouchableOpacity
                style={styles.aiSendBtn}
                onPress={() => handleAskAI()}
              >
                <Feather name="arrow-up" size={18} color="#000000" />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 12, maxHeight: 38 }}
            >
              {AI_PROMPTS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.promptChip}
                  onPress={() => {
                    setAiQuery(item.prompt);
                    handleAskAI(item.prompt);
                  }}
                >
                  <Text style={styles.promptChipText}>{item.prompt}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {aiResult && (
              <View style={styles.aiResultCard}>
                <Text style={styles.aiResultLabel}>RECOMMENDED WELCOME</Text>
                <Text style={styles.aiResultTitle}>{aiResult.title}</Text>
                <Text style={styles.aiResultMeta}>
                  Host: {aiResult.hostName} • {aiResult.estimatedPrice}
                </Text>
                <Text style={styles.aiResultSummary}>{aiResult.summary}</Text>

                <TouchableOpacity
                  style={styles.primaryWhiteBtn}
                  onPress={() => {
                    setAiModalVisible(false);
                    startBooking(`AI Curated: ${aiResult.title} with ${aiResult.hostName}`);
                  }}
                >
                  <Text style={styles.primaryWhiteBtnText}>Book This Welcome</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* ==================== MODAL: SEARCH ==================== */}
      <Modal
        visible={searchModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { maxHeight: '82%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Search Welcomes &amp; Artists</Text>
              <TouchableOpacity onPress={() => setSearchModalVisible(false)}>
                <Feather name="x" size={22} color="#8E8E98" />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBarBox}>
              <Feather name="search" size={16} color="#8E8E98" />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search singers, DJs, cities, welcomes..."
                placeholderTextColor="#6E6E78"
                style={styles.searchInput}
                autoFocus
              />
            </View>

            <ScrollView style={{ marginTop: 14 }} showsVerticalScrollIndicator={false}>
              <Text style={styles.searchSectionLabel}>HOSTS &amp; ARTISTS</Text>
              {searchResults.hosts.map((host) => (
                <TouchableOpacity
                  key={host.id}
                  style={styles.searchRow}
                  onPress={() => {
                    setSearchModalVisible(false);
                    navigation.navigate('ArtistDetail', { artist: host });
                  }}
                >
                  <Image source={{ uri: host.avatar }} style={styles.searchThumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.searchRowTitle}>{host.name}</Text>
                    <Text style={styles.searchRowSub}>
                      {host.role} • {host.city}
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={18} color="#6E6E78" />
                </TouchableOpacity>
              ))}

              <Text style={[styles.searchSectionLabel, { marginTop: 16 }]}>WELCOMES</Text>
              {searchResults.welcomes.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  style={styles.searchRow}
                  onPress={() => {
                    setSearchModalVisible(false);
                    setSelectedWelcome(w);
                  }}
                >
                  <Image source={{ uri: w.image }} style={styles.searchThumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.searchRowTitle}>{w.title}</Text>
                    <Text style={styles.searchRowSub}>
                      {w.location} • {w.price}
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={18} color="#6E6E78" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ==================== MODAL: HOST DETAIL ==================== */}
      <Modal
        visible={!!selectedHost}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedHost(null)}
      >
        <View style={styles.modalBackdrop}>
          {selectedHost && (
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Host &amp; Artist Profile</Text>
                <TouchableOpacity onPress={() => setSelectedHost(null)}>
                  <Feather name="x" size={22} color="#8E8E98" />
                </TouchableOpacity>
              </View>

              <View style={styles.hostDetailTop}>
                <Image source={{ uri: selectedHost.avatar }} style={styles.hostDetailAvatar} />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.hostDetailName}>{selectedHost.name}</Text>
                  <Text style={styles.hostDetailRole}>{selectedHost.role}</Text>
                  <Text style={styles.hostDetailMeta}>
                    ★ {selectedHost.rating} • {selectedHost.welcomesHosted}+ Welcomes •{' '}
                    {selectedHost.city}
                  </Text>
                </View>
              </View>

              <Text style={styles.modalDesc}>{selectedHost.bio}</Text>

              <View style={styles.specialtiesWrap}>
                {selectedHost.specialties.map((sp) => (
                  <View key={sp} style={styles.specialtyChip}>
                    <Text style={styles.specialtyText}>{sp}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.priceFooterRow}>
                <View>
                  <Text style={styles.priceLabel}>Starting at</Text>
                  <Text style={styles.priceValue}>{selectedHost.priceLabel}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity
                    style={styles.primaryWhiteBtnCompact}
                    onPress={() => {
                      const host = selectedHost;
                      setSelectedHost(null);
                      navigation.navigate('BookShow', {
                        artist: host,
                        categoryTitle: host.category,
                      });
                    }}
                  >
                    <Text style={styles.primaryWhiteBtnText}>Book Show</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.primaryWhiteBtnCompact,
                      {
                        backgroundColor: '#1C1C22',
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.16)',
                      },
                    ]}
                    onPress={() => {
                      const hostName = selectedHost.name;
                      const hostRole = selectedHost.role;
                      setSelectedHost(null);
                      startBooking(`Requested Host/Artist: ${hostName} (${hostRole})`);
                    }}
                  >
                    <Text style={[styles.primaryWhiteBtnText, { color: '#FFFFFF' }]}>
                      Book Welcome
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* ==================== MODAL: ALL HOSTS ==================== */}
      <Modal
        visible={allHostsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAllHostsModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Top Hosts &amp; Artists</Text>
              <TouchableOpacity onPress={() => setAllHostsModalVisible(false)}>
                <Feather name="x" size={22} color="#8E8E98" />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 12, maxHeight: 38 }}
            >
              {ARTIST_CATEGORIES.map((cat) => {
                const active = hostCategory === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => setHostCategory(cat.id)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <ScrollView showsVerticalScrollIndicator={false}>
              {filteredHosts.map((host) => {
                const liked = wishlistItems.some((a) => a.id === host.id);
                return (
                  <TouchableOpacity
                    key={host.id}
                    style={styles.searchRow}
                    onPress={() => {
                      setAllHostsModalVisible(false);
                      navigation.navigate('ArtistDetail', { artist: host });
                    }}
                  >
                    <Image source={{ uri: host.avatar }} style={styles.searchThumb} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.searchRowTitle}>{host.name}</Text>
                      <Text style={styles.searchRowSub}>
                        {host.role} • {host.priceLabel}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => toggleWishlist(host)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      style={{ padding: 6, marginRight: 4 }}
                    >
                      <Ionicons
                        name={liked ? 'heart' : 'heart-outline'}
                        size={19}
                        color={liked ? '#F25C38' : '#8E8E98'}
                      />
                    </TouchableOpacity>
                    <Feather name="chevron-right" size={18} color="#6E6E78" />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ==================== MODAL: WELCOME EXPERIENCE DETAIL ==================== */}
      <Modal
        visible={!!selectedWelcome}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedWelcome(null)}
      >
        <View style={styles.modalBackdrop}>
          {selectedWelcome && (
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedWelcome.category}</Text>
                <TouchableOpacity onPress={() => setSelectedWelcome(null)}>
                  <Feather name="x" size={22} color="#8E8E98" />
                </TouchableOpacity>
              </View>

              <Image source={{ uri: selectedWelcome.image }} style={styles.modalHeroImg} />

              <Text style={styles.modalHeroTitle}>{selectedWelcome.title}</Text>
              <Text style={styles.modalHeroMeta}>
                {selectedWelcome.location} • {selectedWelcome.timeLabel}
              </Text>
              <Text style={styles.modalDesc}>{selectedWelcome.description}</Text>

              <View style={{ marginTop: 10 }}>
                {selectedWelcome.highlights.map((h) => (
                  <View key={h} style={styles.highlightRow}>
                    <Feather name="check-circle" size={15} color="#60A5FA" />
                    <Text style={styles.highlightText}>{h}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.priceFooterRow}>
                <View>
                  <Text style={styles.priceLabel}>Package Price</Text>
                  <Text style={styles.priceValue}>{selectedWelcome.price}</Text>
                </View>
                <TouchableOpacity
                  style={styles.primaryWhiteBtnCompact}
                  onPress={() => {
                    const title = selectedWelcome.title;
                    setSelectedWelcome(null);
                    startBooking(`Experience: ${title}`);
                  }}
                >
                  <Text style={styles.primaryWhiteBtnText}>Book a Welcome</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* ==================== MODAL: ALL WELCOMES ==================== */}
      <Modal
        visible={allWelcomesModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAllWelcomesModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { maxHeight: '82%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upcoming Welcomes</Text>
              <TouchableOpacity onPress={() => setAllWelcomesModalVisible(false)}>
                <Feather name="x" size={22} color="#8E8E98" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {UPCOMING_WELCOMES.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  style={styles.searchRow}
                  onPress={() => {
                    setAllWelcomesModalVisible(false);
                    setSelectedWelcome(w);
                  }}
                >
                  <Image source={{ uri: w.image }} style={styles.searchThumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.searchRowTitle}>{w.title}</Text>
                    <Text style={styles.searchRowSub}>
                      {w.location} • {w.timeLabel} • {w.price}
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={18} color="#6E6E78" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ==================== MODAL: NOTIFICATIONS ==================== */}
      <Modal
        visible={notifModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNotifModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                <Feather name="x" size={22} color="#8E8E98" />
              </TouchableOpacity>
            </View>

            <View style={styles.notifItem}>
              <Ionicons name="sparkles" size={18} color="#60A5FA" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.searchRowTitle}>Verified Hosts Available Tonight</Text>
                <Text style={styles.searchRowSub}>
                  Book an instant Airport or Rooftop Welcome with live artists in Mumbai &amp; Delhi.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.primaryWhiteBtn, { marginTop: 16 }]}
              onPress={() => {
                setNotifModalVisible(false);
                startBooking();
              }}
            >
              <Text style={styles.primaryWhiteBtnText}>Book a Welcome Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* ==================== FLOATING AI CONCIERGE ICON ==================== */}
      <Animated.View
        style={[
          styles.aiFabWrap,
          {
            bottom: insets.bottom + 94,
            transform: [{ scale: aiPulseAnim }],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => setAiModalVisible(true)}
          accessibilityLabel="Open AI Welcome Finder"
          style={styles.aiFabTouch}
        >
          <LinearGradient
            colors={['#38BDF8', '#2563EB', '#7C3AED']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.aiFabOrb}
          >
            <View style={styles.aiFabInnerRing}>
              <Ionicons name="sparkles" size={22} color="#FFFFFF" />
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  aiFabWrap: {
    position: 'absolute',
    right: 18,
    zIndex: 30,
  },
  aiFabTouch: {
    width: 58,
    height: 58,
    borderRadius: 29,
    padding: 2,
    backgroundColor: 'rgba(56, 189, 248, 0.25)',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.55,
    shadowRadius: 14,
    elevation: 14,
  },
  aiFabOrb: {
    flex: 1,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
  },
  aiFabInnerRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  logoWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: '#000000',
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#141418',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#EF4444',
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  headerAvatarImg: {
    width: '100%',
    height: '100%',
  },
  headerAvatarFallback: {
    flex: 1,
    backgroundColor: '#1E1E26',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarInitials: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  aiBannerWrap: {
    marginBottom: 22,
  },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },
  aiLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  aiOrb: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 6,
  },
  aiOrbInner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  aiTextWrap: {
    marginLeft: 12,
    flex: 1,
  },
  aiTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  aiSubtitle: {
    color: '#8E8E98',
    fontSize: 12,
    marginTop: 2,
  },
  askAiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#22222A',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  askAiText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  seeAllText: {
    color: '#8E8E98',
    fontSize: 13,
    fontWeight: '500',
  },
  hostsScroll: {
    gap: 14,
    paddingRight: 8,
  },
  hostCardItem: {
    width: 82,
    alignItems: 'center',
  },
  hostAvatarWrap: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.16)',
    overflow: 'hidden',
    backgroundColor: '#16161B',
  },
  hostAvatar: {
    width: '100%',
    height: '100%',
  },
  hostName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 7,
    textAlign: 'center',
  },
  hostRole: {
    color: '#8E8E98',
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  bookWelcomeMainCard: {
    marginTop: 18,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.30)',
  },
  bookWelcomeBgImage: {
    borderRadius: 22,
  },
  bookWelcomeOverlay: {
    padding: 14,
  },
  bookWelcomeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  bookWelcomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(96, 165, 250, 0.16)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.28)',
  },
  bookWelcomeBadgeText: {
    color: '#93C5FD',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  bookWelcomeTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  bookWelcomeSub: {
    color: '#D4D4DC',
    fontSize: 12,
    marginTop: 2,
  },
  occasionRow: {
    gap: 7,
    marginTop: 10,
  },
  occasionChip: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  occasionChipText: {
    color: '#F4F4F5',
    fontSize: 11,
    fontWeight: '500',
  },
  bookWelcomeCta: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    height: 40,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  bookWelcomeCtaText: {
    color: '#000000',
    fontSize: 13.5,
    fontWeight: '700',
  },
  categoryCountBadge: {
    backgroundColor: '#16161B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  categoryCountText: {
    color: '#8E8E98',
    fontSize: 11,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featuredCard: {
    backgroundColor: '#121216',
    borderRadius: 24,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },
  featuredImage: {
    width: '100%',
    height: 210,
    borderRadius: 18,
    backgroundColor: '#1C1C22',
  },
  featuredImageSmall: {
    width: '100%',
    height: 165,
    borderRadius: 18,
    backgroundColor: '#1C1C22',
  },
  featuredBody: {
    paddingTop: 14,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  featuredTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 7,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    color: '#8E8E98',
    fontSize: 13,
    fontWeight: '400',
  },
  viewDetailsBtn: {
    marginTop: 14,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1C1C22',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailsText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  coreActionCard: {
    marginTop: 18,
    backgroundColor: '#121216',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },
  coreActionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  coreActionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  coreActionSubtitle: {
    color: '#8E8E98',
    fontSize: 12,
    marginTop: 2,
  },
  bookNowPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bookNowPillText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700',
  },
  categoryPillsRow: {
    gap: 8,
    marginTop: 14,
  },
  categoryPill: {
    backgroundColor: '#1C1C22',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  categoryPillText: {
    color: '#D4D4DC',
    fontSize: 12,
    fontWeight: '500',
  },
  packagesScroll: {
    gap: 10,
  },
  pkgMiniCard: {
    backgroundColor: '#121216',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 140,
  },
  pkgMiniName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  pkgMiniPrice: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },

  // Modals
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#121216',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  modalDesc: {
    color: '#8E8E98',
    fontSize: 13,
    lineHeight: 19,
  },
  aiInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    backgroundColor: '#1C1C22',
    borderRadius: 22,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  modalInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    height: 36,
  },
  aiSendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptChip: {
    backgroundColor: '#1C1C22',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  promptChipText: {
    color: '#D4D4DC',
    fontSize: 12,
  },
  aiResultCard: {
    marginTop: 16,
    backgroundColor: '#18181F',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(96,165,250,0.3)',
  },
  aiResultLabel: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  aiResultTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 4,
  },
  aiResultMeta: {
    color: '#93C5FD',
    fontSize: 13,
    marginTop: 2,
  },
  aiResultSummary: {
    color: '#A1A1AA',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 14,
  },
  primaryWhiteBtn: {
    backgroundColor: '#FFFFFF',
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryWhiteBtnCompact: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryWhiteBtnText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C22',
    borderRadius: 18,
    paddingHorizontal: 14,
    height: 44,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  searchSectionLabel: {
    color: '#6E6E78',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  searchThumb: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#1C1C22',
  },
  searchRowTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  searchRowSub: {
    color: '#8E8E98',
    fontSize: 12,
    marginTop: 2,
  },
  hostDetailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  hostDetailAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  hostDetailName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  hostDetailRole: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  hostDetailMeta: {
    color: '#8E8E98',
    fontSize: 12,
    marginTop: 4,
  },
  specialtiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  specialtyChip: {
    backgroundColor: '#1C1C22',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  specialtyText: {
    color: '#D4D4DC',
    fontSize: 12,
  },
  priceFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.10)',
  },
  priceLabel: {
    color: '#8E8E98',
    fontSize: 12,
  },
  priceValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#1C1C22',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterChipActive: {
    backgroundColor: '#FFFFFF',
  },
  filterChipText: {
    color: '#D4D4DC',
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#000000',
  },
  modalHeroImg: {
    width: '100%',
    height: 175,
    borderRadius: 18,
    marginBottom: 12,
  },
  modalHeroTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  modalHeroMeta: {
    color: '#8E8E98',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 10,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  highlightText: {
    color: '#E4E4E7',
    fontSize: 13,
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1C1C22',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  workGallerySub: {
    color: '#8E8E98',
    fontSize: 11,
    marginTop: 2,
  },
  workGalleryStrip: {
    paddingRight: 8,
    gap: 12,
  },
  workGalleryMiniCard: {
    width: 170,
    borderRadius: 16,
    backgroundColor: '#141418',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  workGalleryMiniImg: {
    width: '100%',
    height: 102,
    backgroundColor: '#1C1C22',
  },
  workGalleryMiniBody: {
    padding: 10,
  },
  workGalleryMiniTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  workGalleryMiniCat: {
    color: '#F25C38',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});

export default HomeScreen;
