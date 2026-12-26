import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import SafeScreen from '../../components/layout/SafeScreen';
import useAuth from '../../hooks/useAuth';
import useTheme from '../../hooks/useTheme';
import { showAppAlert } from '../../store/uiStore';
import api from '../../services/api';
import {
  normalizeIndianMobile,
  validateEmail,
  validateMobile,
  validateName,
  validatePaymentDetails,
} from '../../utils/validators';

const PASS_TIERS = [
  { id: 'general', label: 'General Entry', price: 799, perk: 'Open Lawn / Standing Access', icon: 'ticket-outline' },
  { id: 'vip', label: 'VIP Lounge', price: 1999, perk: 'Reserved Seating + Refreshments', icon: 'sparkles-outline' },
  { id: 'backstage', label: 'Meet & Greet', price: 3999, perk: 'Front Row + Photo with Artist', icon: 'star-outline' },
];

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
  { id: 'card', label: 'Credit / Debit Card' },
  { id: 'netbanking', label: 'Net Banking' },
  { id: 'pay_at_venue', label: 'Pay at Venue' },
];

const AttendShowScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { colors } = theme;
  const artist = route?.params?.artist || {};

  const [selectedTier, setSelectedTier] = useState(PASS_TIERS[0]);
  const [passCount, setPassCount] = useState(2);
  const [attendeeName, setAttendeeName] = useState(user?.name || '');
  const [attendeeMobile, setAttendeeMobile] = useState(user?.mobile || '');
  const [attendeeEmail, setAttendeeEmail] = useState(user?.email || '');

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const ticketSubtotal = selectedTier.price * passCount;
  const convenienceFee = Math.round(ticketSubtotal * 0.05);
  const totalPayable = ticketSubtotal + convenienceFee;

  const showDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  })();

  const handlePayAndReserve = async () => {
    const cleanName = attendeeName.trim();
    const cleanMobile = normalizeIndianMobile(attendeeMobile);
    const cleanEmail = attendeeEmail.trim();
    if (!validateName(cleanName)) {
      return showAppAlert('Invalid Name', 'Please enter your full name (at least 2 characters).', null, 'warning');
    }
    if (!validateMobile(cleanMobile)) {
      return showAppAlert('Invalid Mobile', 'Please enter a valid 10-digit Indian mobile number.', null, 'warning');
    }
    if (!validateEmail(cleanEmail)) {
      return showAppAlert('Invalid Email', 'Please enter a valid email address.', null, 'warning');
    }
    const paymentErr = validatePaymentDetails({
      paymentMethod,
      upiId,
      cardNumber,
      cardExpiry,
      cardCvv,
    });
    if (paymentErr) {
      return showAppAlert('Payment Details Required', paymentErr, null, 'warning');
    }

    setLoading(true);
    try {
      const res = await api.post('/shows/book', {
        artistId: artist.id || '',
        artistName: artist.name || 'Artist',
        category: artist.categoryId || artist.category || 'live-show',
        city: artist.city || 'Mumbai',
        venue: `${artist.city || 'Mumbai'} Arena Live Stage`,
        eventDate: showDate,
        eventTime: '20:00',
        eventType: `Live Show Pass (${selectedTier.label})`,
        durationHours: 3,
        guestCount: passCount,
        customerName: cleanName,
        customerMobile: cleanMobile,
        customerEmail: cleanEmail,
        notes: `Ticket Tier: ${selectedTier.label} x ${passCount}`,
        artistFee: ticketSubtotal,
        paymentMethod,
      });

      const sb = res?.data?.showBooking;
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setUpiId('');
      setReceipt({
        bookingCode: sb?.bookingCode || `PASS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        transactionId: sb?.transactionId || `TXN-${Date.now().toString().slice(-6)}`,
        totalAmount: sb?.totalAmount || totalPayable,
        paymentStatus: sb?.paymentStatus || (paymentMethod === 'pay_at_venue' ? 'pending' : 'paid'),
      });
    } catch (err) {
      showAppAlert(
        'Payment Failed',
        err?.response?.data?.message || err?.message || 'Unable to process ticket booking.',
        null,
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Top Bar */}
        <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Feather name="arrow-left" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              Attend Live Show
            </Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]} numberOfLines={1}>
              {artist.name} • {artist.city || 'Mumbai'}
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Artist Show Banner */}
          <LinearGradient
            colors={['#2B1812', '#17141A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBanner}
          >
            <Image
              source={{ uri: artist.avatar || artist.image }}
              style={styles.heroAvatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.heroEyebrow}>UPCOMING CONCERT PASS</Text>
              <Text style={styles.heroName}>{artist.name} Live</Text>
              <Text style={styles.heroMeta}>
                🗓 {showDate} • 8:00 PM • {artist.city || 'Mumbai'} Arena
              </Text>
            </View>
          </LinearGradient>

          {receipt ? (
            <View style={[styles.receiptCard, { backgroundColor: colors.surface, borderColor: '#22C55E' }]}>
              <Ionicons name="checkmark-circle" size={56} color="#22C55E" />
              <Text style={[styles.receiptTitle, { color: colors.textPrimary }]}>
                Tickets Confirmed!
              </Text>
              <Text style={[styles.receiptSub, { color: colors.textSecondary }]}>
                {passCount} × {selectedTier.label} for {artist.name} Live
              </Text>

              <View style={[styles.receiptBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <View style={styles.receiptRow}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Pass Code</Text>
                  <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 13 }}>
                    {receipt.bookingCode}
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Transaction ID</Text>
                  <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 12 }}>
                    {receipt.transactionId}
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Total Paid</Text>
                  <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14 }}>
                    ₹{receipt.totalAmount.toLocaleString('en-IN')}
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Payment Status</Text>
                  <Text style={{ color: '#22C55E', fontWeight: '800', fontSize: 12 }}>
                    {String(receipt.paymentStatus).toUpperCase()}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => navigation.popToTop()}
                style={[styles.payBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.payBtnText}>Back to Home</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* 1. Pass Tier Selection */}
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  1. Select Ticket Tier
                </Text>
                <View style={{ gap: 10 }}>
                  {PASS_TIERS.map((tier) => {
                    const active = selectedTier.id === tier.id;
                    return (
                      <TouchableOpacity
                        key={tier.id}
                        activeOpacity={0.85}
                        onPress={() => setSelectedTier(tier)}
                        style={[
                          styles.tierCard,
                          {
                            backgroundColor: active ? colors.primary + '14' : colors.background,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        <View style={[styles.tierIcon, { backgroundColor: colors.primary + '20' }]}>
                          <Ionicons name={tier.icon} size={18} color={colors.primary} />
                        </View>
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
                </View>

                {/* Quantity Stepper */}
                <View style={[styles.qtyRow, { borderTopColor: colors.border }]}>
                  <Text style={[styles.qtyLabel, { color: colors.textPrimary }]}>
                    Number of Tickets
                  </Text>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      onPress={() => setPassCount((c) => Math.max(1, c - 1))}
                      style={[styles.stepBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
                    >
                      <Feather name="minus" size={16} color={colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={[styles.qtyValue, { color: colors.textPrimary }]}>{passCount}</Text>
                    <TouchableOpacity
                      onPress={() => setPassCount((c) => Math.min(10, c + 1))}
                      style={[styles.stepBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
                    >
                      <Feather name="plus" size={16} color={colors.textPrimary} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* 2. Attendee Info */}
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  2. Attendee Details
                </Text>
                <TextInput
                  value={attendeeName}
                  onChangeText={setAttendeeName}
                  placeholder="Full Name *"
                  placeholderTextColor={colors.textTertiary}
                  style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                />
                <TextInput
                  value={attendeeMobile}
                  onChangeText={setAttendeeMobile}
                  keyboardType="phone-pad"
                  placeholder="Mobile Number *"
                  placeholderTextColor={colors.textTertiary}
                  style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                />
                <TextInput
                  value={attendeeEmail}
                  onChangeText={setAttendeeEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Email Address *"
                  placeholderTextColor={colors.textTertiary}
                  style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                />
              </View>

              {/* 3. Payment Method & Summary */}
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  3. Payment &amp; Checkout
                </Text>

                <View style={styles.payGrid}>
                  {PAYMENT_METHODS.map((pm) => {
                    const active = paymentMethod === pm.id;
                    return (
                      <TouchableOpacity
                        key={pm.id}
                        onPress={() => setPaymentMethod(pm.id)}
                        style={[
                          styles.payOption,
                          {
                            backgroundColor: active ? colors.primary + '16' : colors.background,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '700',
                            color: active ? colors.primary : colors.textPrimary,
                          }}
                        >
                          {pm.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {paymentMethod === 'upi' && (
                  <TextInput
                    value={upiId}
                    onChangeText={setUpiId}
                    autoCapitalize="none"
                    placeholder="Enter UPI ID (e.g. name@okicici)"
                    placeholderTextColor={colors.textTertiary}
                    style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                  />
                )}

                {paymentMethod === 'card' && (
                  <View style={{ gap: 10 }}>
                    <TextInput
                      value={cardNumber}
                      onChangeText={setCardNumber}
                      keyboardType="numeric"
                      placeholder="Card Number (16 digits)"
                      placeholderTextColor={colors.textTertiary}
                      style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                    />
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <TextInput
                        value={cardExpiry}
                        onChangeText={setCardExpiry}
                        placeholder="MM/YY"
                        placeholderTextColor={colors.textTertiary}
                        style={[styles.input, { flex: 1, color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                      />
                      <TextInput
                        value={cardCvv}
                        onChangeText={setCardCvv}
                        keyboardType="numeric"
                        secureTextEntry
                        placeholder="CVV"
                        placeholderTextColor={colors.textTertiary}
                        style={[styles.input, { flex: 1, color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                      />
                    </View>
                  </View>
                )}

                {/* Price Breakdown */}
                <View style={[styles.summaryBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <View style={styles.summaryRow}>
                    <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>
                      Tickets ({passCount} × ₹{selectedTier.price})
                    </Text>
                    <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                      ₹{ticketSubtotal.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>
                      Convenience Fee (5%)
                    </Text>
                    <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                      ₹{convenienceFee.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <View style={[styles.summaryRow, { paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
                    <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 15 }}>
                      Total Payable
                    </Text>
                    <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 18 }}>
                      ₹{totalPayable.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.9}
                  disabled={loading}
                  onPress={handlePayAndReserve}
                  style={[styles.payBtn, { backgroundColor: colors.primary }]}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="shield-checkmark-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.payBtnText}>
                        {paymentMethod === 'pay_at_venue'
                          ? `Reserve ${passCount} Tickets • ₹${totalPayable.toLocaleString('en-IN')}`
                          : `Pay ₹${totalPayable.toLocaleString('en-IN')} & Book Tickets`}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  headerSub: { fontSize: 12, marginTop: 1 },
  scroll: { padding: 16, paddingBottom: 140, gap: 14 },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 20,
  },
  heroAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: '#FF6B35',
  },
  heroEyebrow: { color: '#FF6B35', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroName: { color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 2 },
  heroMeta: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 3 },
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    gap: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 2 },
  tierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  tierIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierName: { fontSize: 14, fontWeight: '800' },
  tierPerk: { fontSize: 11.5, marginTop: 2 },
  tierPrice: { fontSize: 15, fontWeight: '800' },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  qtyLabel: { fontSize: 14, fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: { fontSize: 16, fontWeight: '800', minWidth: 22, textAlign: 'center' },
  input: {
    height: 46,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 13.5,
  },
  payGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  payOption: {
    width: '48.5%',
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  summaryBox: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
    marginTop: 4,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
    marginTop: 4,
  },
  payBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  receiptCard: {
    padding: 22,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 10,
  },
  receiptTitle: { fontSize: 22, fontWeight: '800' },
  receiptSub: { fontSize: 13 },
  receiptBox: {
    width: '100%',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    marginVertical: 6,
  },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

export default AttendShowScreen;

