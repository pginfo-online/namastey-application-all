import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  RefreshControl,
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import useTheme from '../../hooks/useTheme';
import useToast from '../../hooks/useToast';
import artistService from '../../services/artist.service';

const MAIN_TABS = [
  { id: 'bookings', label: 'Bookings' },
  { id: 'passes', label: 'Passes' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'previous', label: 'Previous' },
];

const SUB_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
];

const ArtistDashboardScreen = ({ navigation }) => {
  const { theme, isDark } = useTheme();
  const { colors } = theme;
  const toast = useToast();
  const { width } = useWindowDimensions();

  const [artist, setArtist] = useState(null);
  const [shows, setShows] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const [activeTab, setActiveTab] = useState('bookings');
  const [subFilter, setSubFilter] = useState('all');

  // Animations
  const enterAnim = useRef(new Animated.Value(0)).current;
  const listFadeAnim = useRef(new Animated.Value(1)).current;
  const listSlideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  const animateListTransition = () => {
    listFadeAnim.setValue(0.25);
    listSlideAnim.setValue(10);
    Animated.parallel([
      Animated.timing(listFadeAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(listSlideAnim, {
        toValue: 0,
        tension: 90,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    animateListTransition();
  };

  const handleSelectSubFilter = (filterId) => {
    setSubFilter(filterId);
    animateListTransition();
  };

  const loadDashboard = async () => {
    setRefreshing(true);
    try {
      const [profile, showList] = await Promise.all([
        artistService.getMyProfile(),
        artistService.getArtistShows(),
      ]);
      setArtist(profile);
      setShows(showList || []);
    } catch {
      // silent
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [])
  );

  const handleToggleAvailability = async (val) => {
    try {
      const updated = await artistService.toggleAvailability(val);
      setArtist(updated);
      toast.success(val ? 'You are now Live for bookings' : 'Marked as Unavailable');
    } catch {
      toast.error('Failed to update availability');
    }
  };

  const handleShowAction = async (showId, status) => {
    try {
      await artistService.updateShowStatus(showId, status);
      toast.success(`Show marked as ${status}`);
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  // Categorized datasets
  const passBookings = useMemo(
    () => shows.filter((s) => String(s.eventType || '').toLowerCase().includes('live show pass')),
    [shows]
  );
  const functionBookings = useMemo(
    () => shows.filter((s) => !String(s.eventType || '').toLowerCase().includes('live show pass')),
    [shows]
  );
  const upcomingShows = useMemo(
    () => shows.filter((s) => s.status === 'confirmed' || s.status === 'pending'),
    [shows]
  );
  const previousShows = useMemo(
    () => shows.filter((s) => s.status === 'completed'),
    [shows]
  );
  const pendingCount = useMemo(
    () => functionBookings.filter((s) => s.status === 'pending').length,
    [functionBookings]
  );

  const totalRevenue = useMemo(
    () =>
      shows
        .filter((s) => s.status !== 'cancelled')
        .reduce((sum, s) => sum + (Number(s.artistFee) || Number(s.totalAmount) || 0), 0),
    [shows]
  );

  const visibleItems = useMemo(() => {
    let base = functionBookings;
    if (activeTab === 'passes') base = passBookings;
    else if (activeTab === 'upcoming') base = upcomingShows;
    else if (activeTab === 'previous') base = previousShows;

    if (subFilter === 'pending') return base.filter((s) => s.status === 'pending');
    if (subFilter === 'approved') return base.filter((s) => s.status === 'confirmed' || s.status === 'completed');
    return base;
  }, [activeTab, subFilter, functionBookings, passBookings, upcomingShows, previousShows]);

  const sectionMeta = useMemo(() => {
    if (activeTab === 'passes') {
      return {
        title: 'Want to Attend\nPasses',
        emptyTitle: 'No show passes booked yet',
        emptySub: 'Users reserving tickets to attend your live shows appear here.',
      };
    }
    if (activeTab === 'upcoming') {
      return {
        title: 'Upcoming\nShows',
        emptyTitle: 'No upcoming shows scheduled',
        emptySub: 'Approved and upcoming performances appear here.',
      };
    }
    if (activeTab === 'previous') {
      return {
        title: 'Previous\nShows',
        emptyTitle: 'No previous completed shows',
        emptySub: 'Your completed performances and earnings history appear here.',
      };
    }
    return {
      title: 'Show Booking\nRequests',
      emptyTitle: 'No booking requests in this view',
      emptySub: 'Welcomer invitations for private & function shows appear here.',
    };
  }, [activeTab]);

  const kpiCardWidth = (width - 44) / 2;

  const kpiCards = [
    {
      tab: 'bookings',
      label: 'Booking Requests',
      value: functionBookings.length,
      tag: `${pendingCount} Pending`,
      tagColor: '#F25C38',
    },
    {
      tab: 'passes',
      label: 'Want to Attend',
      value: passBookings.length,
      tag: 'Passes',
      tagColor: '#F59E0B',
    },
    {
      tab: 'upcoming',
      label: 'Upcoming Shows',
      value: upcomingShows.length,
      tag: null,
      tagColor: '#3B82F6',
    },
    {
      tab: 'previous',
      label: 'Previous Shows',
      value: previousShows.length,
      tag: null,
      tagColor: '#22C55E',
    },
  ];

  const headerTranslate = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Executive Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <Image
            source={
              artist?.photo?.url
                ? { uri: artist.photo.url }
                : require('../../../assets/images/logo.png')
            }
            style={[styles.avatar, { borderColor: colors.primary }]}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
              {artist?.displayName || 'Artist Studio'}
            </Text>
            <Text style={[styles.specialtySub, { color: colors.textSecondary }]} numberOfLines={1}>
              {artist?.city || 'India'} • ₹{totalRevenue.toLocaleString('en-IN')} earned
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Switch
            value={Boolean(artist?.isAvailable ?? true)}
            onValueChange={handleToggleAvailability}
            trackColor={{ false: colors.border, true: '#22C55E' }}
            thumbColor="#FFFFFF"
          />
          <TouchableOpacity
            onPress={() => navigation.navigate('ArtistSetup', { artist })}
            style={[
              styles.editBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather name="edit-2" size={15} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadDashboard} />}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: enterAnim,
            transform: [{ translateY: headerTranslate }],
            gap: 14,
          }}
        >
          {/* Compact Revenue & Status Banner */}
          <LinearGradient
            colors={isDark ? ['#241714', '#16141C'] : ['#FF6B35', '#D94B1C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.miniBanner,
              { borderColor: isDark ? colors.primary + '44' : 'transparent' },
            ]}
          >
            <View>
              <Text style={styles.bannerEyebrow}>STUDIO OVERVIEW</Text>
              <Text style={styles.bannerTitle}>
                ₹{totalRevenue.toLocaleString('en-IN')} Total • {(artist?.rating || 5).toFixed(1)} ★
              </Text>
            </View>
            <View style={styles.statusChip}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      artist?.approvalStatus === 'approved' ? '#22C55E' : '#F59E0B',
                  },
                ]}
              />
              <Text style={styles.statusChipText}>
                {artist?.approvalStatus === 'approved'
                  ? 'Verified'
                  : artist?.approvalStatus || 'Pending'}
              </Text>
            </View>
          </LinearGradient>

          {/* 2x2 Interactive KPI Cards */}
          <View style={styles.kpiGrid}>
            {[kpiCards.slice(0, 2), kpiCards.slice(2, 4)].map((row, rowIdx) => (
              <View key={rowIdx} style={styles.kpiRow}>
                {row.map((k) => {
                  const selected = activeTab === k.tab;
                  return (
                    <TouchableOpacity
                      key={k.tab}
                      activeOpacity={0.86}
                      onPress={() => handleSelectTab(k.tab)}
                      style={[
                        styles.kpiCard,
                        {
                          flex: 1,
                          backgroundColor: colors.surface,
                          borderColor: selected ? '#F25C38' : colors.border,
                          borderWidth: selected ? 1.6 : 1,
                        },
                      ]}
                    >
                      <Text style={[styles.kpiLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                        {k.label}
                      </Text>
                      <View style={styles.kpiBottom}>
                        <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
                          {k.value}
                        </Text>
                        {k.tag && (
                          <Text style={[styles.kpiTag, { color: k.tagColor }]}>
                            {k.tag}
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>

          {/* 4-Tab Segmented Bar */}
          <View
            style={[
              styles.segmentedBar,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {MAIN_TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.85}
                  onPress={() => handleSelectTab(t.id)}
                  style={[
                    styles.segmentItem,
                    active && {
                      backgroundColor: isDark ? '#272732' : colors.primary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      {
                        color: active
                          ? '#FFFFFF'
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Section Title + Sub-filter Pills */}
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionBigTitle, { color: colors.textPrimary }]}>
              {sectionMeta.title}
            </Text>

            <View
              style={[
                styles.subFilterWrap,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {SUB_FILTERS.map((sf) => {
                const active = subFilter === sf.id;
                return (
                  <TouchableOpacity
                    key={sf.id}
                    activeOpacity={0.85}
                    onPress={() => handleSelectSubFilter(sf.id)}
                    style={[
                      styles.subFilterPill,
                      active && {
                        backgroundColor: isDark ? '#272732' : colors.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.subFilterText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {sf.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Animated List / Empty State */}
          <Animated.View
            style={{
              opacity: listFadeAnim,
              transform: [{ translateY: listSlideAnim }],
              gap: 12,
            }}
          >
            {visibleItems.map((s) => (
              <View
                key={s._id}
                style={[
                  styles.showCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.showTop}>
                  <View style={[styles.codePill, { backgroundColor: colors.primary + '18' }]}>
                    <Text style={[styles.showCode, { color: colors.primary }]}>
                      {s.bookingCode}
                    </Text>
                  </View>
                  <Text style={[styles.showPrice, { color: colors.textPrimary }]}>
                    ₹{(s.artistFee || s.totalAmount || 0).toLocaleString('en-IN')}
                  </Text>
                </View>

                <Text style={[styles.showTitle, { color: colors.textPrimary }]}>
                  {s.eventType} • {s.customerName}
                </Text>
                <Text style={[styles.showMeta, { color: colors.textSecondary }]}>
                  📍 {s.venue}, {s.city} • 🗓 {s.eventDate} ({s.eventTime})
                </Text>
                <Text style={[styles.showMeta, { color: colors.textSecondary }]}>
                  👥 {s.guestCount} guests • 📞 {s.customerMobile} • {s.paymentStatus?.toUpperCase()}
                </Text>

                {s.status !== 'completed' && s.status !== 'cancelled' && (
                  <View style={styles.actionRow}>
                    {s.status === 'pending' && (
                      <TouchableOpacity
                        onPress={() => handleShowAction(s._id, 'confirmed')}
                        style={[styles.actionBtn, { backgroundColor: '#22C55E' }]}
                      >
                        <Feather name="check" size={14} color="#FFFFFF" />
                        <Text style={styles.actionBtnText}>Approve</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => handleShowAction(s._id, 'completed')}
                      style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}
                    >
                      <Ionicons name="checkmark-done" size={14} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Complete</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleShowAction(s._id, 'cancelled')}
                      style={[styles.actionBtn, { backgroundColor: '#EF4444' }]}
                    >
                      <Feather name="x" size={14} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Decline</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}

            {visibleItems.length === 0 && (
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  {sectionMeta.emptyTitle}
                </Text>
                <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                  {sectionMeta.emptySub}
                </Text>
              </View>
            )}
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 },
  avatar: { width: 42, height: 42, borderRadius: 21, borderWidth: 2 },
  name: { fontSize: 16, fontWeight: '800' },
  specialtySub: { fontSize: 11.5, marginTop: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { padding: 16, paddingBottom: 120 },
  miniBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  bannerEyebrow: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  bannerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', marginTop: 2 },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  kpiGrid: { gap: 12 },
  kpiRow: { flexDirection: 'row', gap: 12 },
  kpiCard: {
    padding: 15,
    borderRadius: 18,
    gap: 10,
  },
  kpiLabel: { fontSize: 12.5, fontWeight: '600' },
  kpiBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  kpiValue: { fontSize: 28, fontWeight: '800', lineHeight: 32 },
  kpiTag: { fontSize: 12.5, fontWeight: '700', paddingBottom: 3 },
  segmentedBar: {
    flexDirection: 'row',
    padding: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 15,
    alignItems: 'center',
  },
  segmentText: { fontSize: 12.5, fontWeight: '700' },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 4,
  },
  sectionBigTitle: { fontSize: 19, fontWeight: '800', lineHeight: 24 },
  subFilterWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    gap: 2,
  },
  subFilterPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  subFilterText: { fontSize: 11.5, fontWeight: '700' },
  showCard: {
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    gap: 6,
  },
  showTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  codePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  showCode: { fontSize: 11, fontWeight: '800' },
  showPrice: { fontSize: 16, fontWeight: '800' },
  showTitle: { fontSize: 15, fontWeight: '800' },
  showMeta: { fontSize: 12, lineHeight: 17 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 12,
  },
  actionBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  emptyCard: {
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', textAlign: 'center' },
  emptySub: { fontSize: 12.5, textAlign: 'center', lineHeight: 18 },
});

export default ArtistDashboardScreen;
