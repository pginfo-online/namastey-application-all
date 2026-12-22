import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Modal,
  TextInput,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';
import useBooking from '../../hooks/useBooking';
import useWishlistStore from '../../store/wishlistStore';
import artistService from '../../services/artist.service';

const PASS_TIERS = [
  { id: 'general', label: 'General Entry', price: 799, perk: 'Open Lawn / Standing Access' },
  { id: 'vip', label: 'VIP Lounge', price: 1999, perk: 'Reserved Seating + Refreshments' },
  { id: 'backstage', label: 'Meet & Greet', price: 3999, perk: 'Front Row + Photo with Artist' },
];

const ArtistDetailScreen = ({ navigation, route }) => {
  const { theme, isDark } = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const { setBookingField } = useBooking();
  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  const paramArtist = route?.params?.artist || null;
  const artistId = route?.params?.artistId || paramArtist?.id;

  const [artist, setArtist] = useState(paramArtist);
  const [loading, setLoading] = useState(!paramArtist && Boolean(artistId));

  // Attend Show Pass Modal state
  const [attendModalVisible, setAttendModalVisible] = useState(false);
  const [selectedTier, setSelectedTier] = useState(PASS_TIERS[0]);
  const [passCount, setPassCount] = useState('2');
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeMobile, setAttendeeMobile] = useState('');
  const [passCode, setPassCode] = useState(null);

  useEffect(() => {
    let mounted = true;
    if (artistId && (!paramArtist || paramArtist.isLiveBackend)) {
      artistService
        .getArtistById(artistId)
        .then((fresh) => {
          if (mounted && fresh) setArtist(fresh);
        })
        .catch(() => {})
        .finally(() => {
          if (mounted) setLoading(false);
        });
    } else {
      setLoading(false);
    }
    return () => {
      mounted = false;
    };
  }, [artistId]);

  if (loading || !artist) {
    return (
      <View
        style={[
          styles.centerBox,
          { backgroundColor: colors.background },
        ]}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <>
            <Ionicons name="person-circle-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.notFoundText, { color: colors.textSecondary }]}>
              Artist details unavailable.
            </Text>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[styles.backPill, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.backPillText}>Go Back</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  const heroImage = artist.image || artist.avatar;
  const specialties =
    artist.specialties?.length > 0
      ? artist.specialties
      : ['VIP Guest Welcomes', 'Live Stage Shows', 'Weddings & Galas'];
  const languages =
    artist.languages?.length > 0 ? artist.languages : ['Hindi', 'English'];
  const bioText =
    artist.bio?.trim() ||
    `${artist.name} is a verified ${artist.category || 'live'} performer based in ${
      artist.city || 'India'
    }, specializing in ${artist.specialty || 'curated live welcomes & shows'}.`;

  const handleBookWelcome = () => {
    setBookingField(
      'specialInstructions',
      `Requested Artist: ${artist.name} (${artist.specialty})`
    );
    navigation.navigate('BookingWizard', { screen: 'BookingFlow' });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
      >
        {/* Hero Cover */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: heroImage }} style={styles.heroImg} />
          <LinearGradient
            colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0.15)', colors.background]}
            style={StyleSheet.absoluteFillObject}
          />

          {/* Top Floating Back Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            style={[styles.backBtn, { top: insets.top + 10 }]}
          >
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Top-Right Heart / Wish List Button */}
          <TouchableOpacity
            onPress={() => toggleWishlist(artist)}
            activeOpacity={0.8}
            style={[styles.heartHeroBtn, { top: insets.top + 10 }]}
          >
            <Ionicons
              name={wishlistItems.some((a) => a.id === artist.id) ? 'heart' : 'heart-outline'}
              size={20}
              color={wishlistItems.some((a) => a.id === artist.id) ? '#F25C38' : '#FFFFFF'}
            />
          </TouchableOpacity>

          {artist.isLiveBackend && (
            <View style={[styles.verifiedBadge, { top: insets.top + 56 }]}>
              <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
              <Text style={styles.verifiedText}>Verified Live Artist</Text>
            </View>
          )}
        </View>

        {/* Overlapping Profile Header */}
        <View style={styles.profileHead}>
          <View style={styles.avatarRow}>
            <Image
              source={{ uri: artist.avatar || heroImage }}
              style={[styles.avatar, { borderColor: colors.primary }]}
            />
            <View style={[styles.ratingBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="star" size={14} color="#FACC15" />
              <Text style={[styles.ratingText, { color: colors.textPrimary }]}>
                {(artist.rating || 4.9).toFixed(1)}
              </Text>
            </View>
          </View>

          <Text style={[styles.name, { color: colors.textPrimary }]}>{artist.name}</Text>
          <Text style={[styles.specialty, { color: colors.primary }]}>
            {artist.specialty || artist.role}
          </Text>

          <View style={styles.locationRow}>
            <Feather name="map-pin" size={13} color={colors.textSecondary} />
            <Text style={[styles.locationText, { color: colors.textSecondary }]}>
              {artist.city || 'Mumbai'}
            </Text>
            <Text style={{ color: colors.textTertiary }}>•</Text>
            <Text style={[styles.locationText, { color: colors.textSecondary }]}>
              {artist.category || 'Performer'}
            </Text>
          </View>
        </View>

        {/* 3-Column Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Starting Price</Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {artist.price || artist.priceLabel || '₹15,000'}
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Welcomes</Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {artist.welcomesHosted > 0 ? `${artist.welcomesHosted}+` : '25+'}
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Experience</Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]} numberOfLines={1}>
              {artist.experience ? artist.experience.split('•')[0].trim() : '4+ yrs'}
            </Text>
          </View>
        </View>

        {/* 3 Booking Options for This Artist */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Book {artist.name}
          </Text>
          <Text style={[styles.funcHint, { color: colors.textSecondary }]}>
            Choose how you want to book this artist:
          </Text>

          <View style={{ gap: 10 }}>
            {/* 1. Artist's Show Booking (Attend Show) */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate('AttendShow', { artist })}
              style={[styles.bookingOptionCard, { backgroundColor: colors.background, borderColor: colors.border }]}
            >
              <View style={[styles.optionIconWrap, { backgroundColor: '#3B82F620' }]}>
                <Ionicons name="ticket-outline" size={20} color="#3B82F6" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>
                  1. Attend Artist Show
                </Text>
                <Text style={[styles.optionSub, { color: colors.textSecondary }]}>
                  Reserve entry or VIP passes for upcoming live show
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textTertiary} />
            </TouchableOpacity>

            {/* 2. Arrange Artist Show in Function */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate('BookShow', { artist })}
              style={[styles.bookingOptionCard, { backgroundColor: colors.primary + '14', borderColor: colors.primary }]}
            >
              <View style={[styles.optionIconWrap, { backgroundColor: colors.primary }]}>
                <Ionicons name="calendar-outline" size={20} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>
                  2. Arrange Show in Function
                </Text>
                <Text style={[styles.optionSub, { color: colors.textSecondary }]}>
                  Hire for Wedding, Birthday, Corporate or any function
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.primary} />
            </TouchableOpacity>

            {/* 3. Welcome Booking */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleBookWelcome}
              style={[styles.bookingOptionCard, { backgroundColor: colors.background, borderColor: colors.border }]}
            >
              <View style={[styles.optionIconWrap, { backgroundColor: '#8B5CF620' }]}>
                <Ionicons name="sparkles-outline" size={20} color="#8B5CF6" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>
                  3. Welcome Booking
                </Text>
                <Text style={[styles.optionSub, { color: colors.textSecondary }]}>
                  Book a VIP arrival, baraat or hotel welcome with artist
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Arrange Show for Any Function */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Arrange {artist.name} for Any Function
          </Text>
          <Text style={[styles.funcHint, { color: colors.textSecondary }]}>
            Tap a function below to arrange a custom live show with {artist.name}:
          </Text>
          <View style={styles.chipWrap}>
            {[
              'Wedding / Sangeet',
              'Birthday Party',
              'Engagement / Reception',
              'Anniversary',
              'Corporate Event',
              'Private / House Party',
              'Other Function',
            ].map((fn) => (
              <TouchableOpacity
                key={fn}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate('BookShow', {
                    artist,
                    initialEventType: fn,
                  })
                }
                style={[
                  styles.funcChip,
                  { backgroundColor: colors.background, borderColor: colors.primary + '55' },
                ]}
              >
                <Ionicons name="calendar-outline" size={13} color={colors.primary} />
                <Text style={[styles.chipText, { color: colors.textPrimary }]}>{fn}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* About Section */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>About Artist</Text>
          <Text style={[styles.bioText, { color: colors.textSecondary }]}>{bioText}</Text>
        </View>

        {/* Specialties */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Specialties &amp; Highlights
          </Text>
          <View style={styles.chipWrap}>
            {specialties.map((sp) => (
              <View
                key={sp}
                style={[styles.chip, { backgroundColor: colors.primary + '16', borderColor: colors.primary + '44' }]}
              >
                <Ionicons name="checkmark-circle" size={13} color={colors.primary} />
                <Text style={[styles.chipText, { color: colors.textPrimary }]}>{sp}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Languages & Availability */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.availHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Languages &amp; Status</Text>
            <View style={[styles.availBadge, { backgroundColor: '#22C55E22' }]}>
              <Text style={styles.availBadgeText}>
                {artist.isAvailable === false ? 'Busy' : 'Available'}
              </Text>
            </View>
          </View>
          <View style={styles.chipWrap}>
            {languages.map((lang) => (
              <View
                key={lang}
                style={[styles.langChip, { backgroundColor: colors.background, borderColor: colors.border }]}
              >
                <Text style={[styles.langText, { color: colors.textSecondary }]}>{lang}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Modal: Attend Artist Show (Option 1) */}
      <Modal
        visible={attendModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAttendModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.modalHead}>
              <View>
                <Text style={[styles.modalEyebrow, { color: colors.primary }]}>
                  ATTEND LIVE SHOW
                </Text>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  {artist.name} Live
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAttendModalVisible(false)}>
                <Feather name="x" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {passCode ? (
              <View style={{ alignItems: 'center', paddingVertical: 16, gap: 10 }}>
                <Ionicons name="checkmark-circle" size={48} color="#22C55E" />
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Show Pass Reserved!
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                  Pass Code: <Text style={{ color: colors.primary, fontWeight: '800' }}>{passCode}</Text>
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                  {Math.max(1, Number(passCount) || 1)} × {selectedTier.label} • ₹
                  {selectedTier.price * Math.max(1, Number(passCount) || 1)}
                </Text>
                <TouchableOpacity
                  onPress={() => setAttendModalVisible(false)}
                  style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.modalBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ gap: 10 }}>
                {PASS_TIERS.map((tier) => {
                  const active = selectedTier.id === tier.id;
                  return (
                    <TouchableOpacity
                      key={tier.id}
                      onPress={() => setSelectedTier(tier)}
                      style={[
                        styles.tierCard,
                        {
                          backgroundColor: colors.background,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.tierName, { color: colors.textPrimary }]}>
                          {tier.label}
                        </Text>
                        <Text style={[styles.tierPerk, { color: colors.textSecondary }]}>
                          {tier.perk}
                        </Text>
                      </View>
                      <Text style={[styles.tierPrice, { color: colors.primary }]}>
                        ₹{tier.price}
                      </Text>
                    </TouchableOpacity>
                  );
                })}

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TextInput
                    value={passCount}
                    onChangeText={setPassCount}
                    keyboardType="numeric"
                    placeholder="Passes"
                    placeholderTextColor={colors.textTertiary}
                    style={[
                      styles.modalInput,
                      { width: 80, color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  />
                  <TextInput
                    value={attendeeName}
                    onChangeText={setAttendeeName}
                    placeholder="Your Name"
                    placeholderTextColor={colors.textTertiary}
                    style={[
                      styles.modalInput,
                      { flex: 1, color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  />
                </View>

                <TextInput
                  value={attendeeMobile}
                  onChangeText={setAttendeeMobile}
                  keyboardType="phone-pad"
                  placeholder="Mobile Number"
                  placeholderTextColor={colors.textTertiary}
                  style={[
                    styles.modalInput,
                    { color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />

                <TouchableOpacity
                  onPress={() =>
                    setPassCode(`PASS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`)
                  }
                  style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.modalBtnText}>
                    Reserve {Math.max(1, Number(passCount) || 1)} Pass • ₹
                    {selectedTier.price * Math.max(1, Number(passCount) || 1)}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  notFoundText: { fontSize: 15 },
  backPill: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  backPillText: { color: '#FFFFFF', fontWeight: '700' },
  heroWrap: { height: 260, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  backBtn: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartHeroBtn: {
    position: 'absolute',
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: 'rgba(242,92,56,0.9)',
  },
  verifiedText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  profileHead: { paddingHorizontal: 18, marginTop: -44 },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  avatar: { width: 88, height: 88, borderRadius: 44, borderWidth: 3 },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  ratingText: { fontSize: 14, fontWeight: '800' },
  name: { fontSize: 24, fontWeight: '800' },
  specialty: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  locationText: { fontSize: 12.5 },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  statLabel: { fontSize: 11 },
  statValue: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  funcHint: { fontSize: 12.5, lineHeight: 18, marginBottom: 10 },
  funcChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  bioText: { fontSize: 13.5, lineHeight: 20 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  availHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  availBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  availBadgeText: { color: '#22C55E', fontSize: 11, fontWeight: '800' },
  langChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  langText: { fontSize: 12, fontWeight: '600' },
  inlineActionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 14,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 14,
    borderRadius: 16,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '800' },
  bookingOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  optionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: { fontSize: 14, fontWeight: '800' },
  optionSub: { fontSize: 11.5, marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 32,
  },
  modalHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  modalTitle: { fontSize: 20, fontWeight: '800' },
  tierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  tierName: { fontSize: 14, fontWeight: '700' },
  tierPerk: { fontSize: 11.5, marginTop: 2 },
  tierPrice: { fontSize: 15, fontWeight: '800' },
  modalInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  modalBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  modalBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

export default ArtistDetailScreen;

