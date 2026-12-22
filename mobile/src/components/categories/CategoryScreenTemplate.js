import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import useBooking from '../../hooks/useBooking';
import useTheme from '../../hooks/useTheme';
import useWishlistStore from '../../store/wishlistStore';
import artistService from '../../services/artist.service';

const CategoryIcon = ({ iconFamily, iconName, size, color }) => {
  if (iconFamily === 'Ionicons') {
    return <Ionicons name={iconName} size={size} color={color} />;
  }
  return <Feather name={iconName} size={size} color={color} />;
};

const CategoryScreenTemplate = ({ category, navigation }) => {
  const insets = useSafeAreaInsets();
  const { setBookingField } = useBooking();
  const { theme, isDark } = useTheme();
  const { colors } = theme;
  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const [liveArtists, setLiveArtists] = useState([]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    let mounted = true;
    artistService
      .getPublicArtists({ category: category.id })
      .then((list) => {
        if (mounted) setLiveArtists(list);
      })
      .catch(() => {});

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 65,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
    return () => {
      mounted = false;
    };
  }, [category.id]);

  const combinedArtists = [...liveArtists, ...category.artists];

  const handleBookWelcome = (artist = null) => {
    const note = artist
      ? `Category: ${category.title} | Artist: ${artist.name} (${artist.specialty})`
      : `Category: ${category.title} Welcome Experience`;
    setBookingField('specialInstructions', note);
    navigation.navigate('BookingWizard', { screen: 'BookingFlow' });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Top Navigation Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <Feather name="chevron-left" size={22} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={[styles.topBarTitle, { color: colors.textPrimary }]}>{category.title}</Text>
          <Text style={[styles.topBarSub, { color: colors.textSecondary }]}>{category.subtitle}</Text>
        </View>

        <TouchableOpacity
          style={styles.bookTopPill}
          onPress={() => handleBookWelcome()}
          activeOpacity={0.85}
        >
          <Text style={styles.bookTopPillText}>Book</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Category Hero Card */}
          <LinearGradient
            colors={category.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View
              style={[
                styles.heroIconBadge,
                { borderColor: category.accentColor + '55' },
              ]}
            >
              <CategoryIcon
                iconFamily={category.iconFamily}
                iconName={category.iconName}
                size={26}
                color={category.accentColor}
              />
            </View>

            <Text style={styles.heroTitle}>{category.title} Welcomes</Text>
            <Text style={styles.heroTagline}>{category.tagline}</Text>

            <View style={styles.useCasesRow}>
              {category.welcomeUseCases.map((uc) => (
                <View key={uc} style={styles.useCaseChip}>
                  <Text style={styles.useCaseText}>{uc}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.heroCtaBtn}
              onPress={() => handleBookWelcome()}
              activeOpacity={0.85}
            >
              <Ionicons name="sparkles" size={16} color="#000000" />
              <Text style={styles.heroCtaText}>
                Book a {category.title} Welcome
              </Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Verified Artists & Hosts Section */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Verified {category.title} Talent
            </Text>
            <Text style={[styles.countBadge, { color: colors.textSecondary }]}>
              {combinedArtists.length} Available
            </Text>
          </View>

          {combinedArtists.map((artist) => (
            <View
              key={artist.id}
              style={[
                styles.artistCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate('ArtistDetail', { artist })}
              >
                <View style={styles.artistTop}>
                  <Image
                    source={{ uri: artist.image }}
                    style={styles.artistImage}
                  />
                  <View style={styles.artistInfo}>
                    <View style={styles.nameRow}>
                      <Text style={[styles.artistName, { color: colors.textPrimary }]}>{artist.name}</Text>
                      <TouchableOpacity
                        onPress={() => toggleWishlist(artist)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        style={{ padding: 4, marginRight: 4 }}
                      >
                        <Ionicons
                          name={wishlistItems.some((a) => a.id === artist.id) ? 'heart' : 'heart-outline'}
                          size={19}
                          color={wishlistItems.some((a) => a.id === artist.id) ? '#F25C38' : colors.textSecondary}
                        />
                      </TouchableOpacity>
                      <View style={styles.ratingPill}>
                        <Ionicons name="star" size={11} color="#FACC15" />
                        <Text style={styles.ratingText}>{artist.rating}</Text>
                      </View>
                    </View>

                    <Text
                      style={[
                        styles.artistSpecialty,
                        { color: category.accentColor },
                      ]}
                    >
                      {artist.specialty}
                    </Text>

                    <View style={styles.metaRow}>
                      <Feather name="map-pin" size={12} color={colors.textSecondary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>{artist.city}</Text>
                      <Text style={[styles.metaDot, { color: colors.textTertiary }]}>•</Text>
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>{artist.experience}</Text>
                    </View>
                  </View>
                </View>

                <Text style={[styles.artistBio, { color: colors.textSecondary }]}>{artist.bio}</Text>
              </TouchableOpacity>

              <View style={[styles.artistFooter, { borderTopColor: colors.border }]}>
                <View>
                  <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Starting Price</Text>
                  <Text style={[styles.priceValue, { color: colors.textPrimary }]}>{artist.price}</Text>
                </View>

                <View style={styles.actionBtnsRow}>
                  <TouchableOpacity
                    style={styles.bookShowBtn}
                    onPress={() =>
                      navigation.navigate('BookShow', {
                        artist,
                        categoryTitle: category.title,
                      })
                    }
                    activeOpacity={0.85}
                  >
                    <Text style={styles.bookShowText}>Book Show</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.bookArtistBtn}
                    onPress={() => handleBookWelcome(artist)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.bookArtistText}>Book Welcome</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
    backgroundColor: '#000000',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#141418',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  topBarSub: {
    color: '#8E8E98',
    fontSize: 11,
    marginTop: 1,
  },
  bookTopPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },
  bookTopPillText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    marginBottom: 24,
  },
  heroIconBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  heroTagline: {
    color: '#D4D4DC',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  useCasesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  useCaseChip: {
    backgroundColor: 'rgba(0,0,0,0.40)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  useCaseText: {
    color: '#E4E4E7',
    fontSize: 11,
    fontWeight: '500',
  },
  heroCtaBtn: {
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    height: 46,
    borderRadius: 23,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroCtaText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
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
  countBadge: {
    color: '#8E8E98',
    fontSize: 12,
    fontWeight: '500',
  },
  artistCard: {
    backgroundColor: '#121216',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    marginBottom: 14,
  },
  artistTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  artistImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1C1C22',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  artistInfo: {
    flex: 1,
    marginLeft: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  artistName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1C1C22',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  artistSpecialty: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  metaText: {
    color: '#8E8E98',
    fontSize: 11,
  },
  metaDot: {
    color: '#5C5C66',
    fontSize: 11,
  },
  artistBio: {
    color: '#A1A1AA',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 12,
  },
  artistFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  priceLabel: {
    color: '#8E8E98',
    fontSize: 11,
  },
  priceValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  actionBtnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookShowBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bookShowText: {
    color: '#000000',
    fontSize: 12.5,
    fontWeight: '700',
  },
  bookArtistBtn: {
    backgroundColor: '#1C1C22',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  bookArtistText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
});

export default CategoryScreenTemplate;

