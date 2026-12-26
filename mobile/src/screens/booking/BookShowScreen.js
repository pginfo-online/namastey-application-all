import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather, Ionicons } from '@expo/vector-icons';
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

const EVENT_TYPES = [
  'Wedding / Sangeet',
  'Birthday Party',
  'Engagement / Reception',
  'Anniversary',
  'Corporate Event',
  'Concert / Gala',
  'Private / House Party',
  'College Fest',
  'Other Function',
];
const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (GPay / PhonePe)' },
  { id: 'card', label: 'Credit / Debit Card' },
  { id: 'netbanking', label: 'Net Banking' },
  { id: 'pay_at_venue', label: 'Pay at Venue' },
];

const parsePrice = (val) => {
  const digits = String(val || '').replace(/[^\d]/g, '');
  const n = Number(digits);
  return n > 0 ? n : 15000;
};

const BookShowScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { theme, isDark } = useTheme();
  const { colors } = theme;
  const artist = route.params?.artist || {};
  const categoryTitle = route.params?.categoryTitle || artist.category || 'Artist';

  const artistFee = parsePrice(artist.price || artist.priceLabel);
  const platformFee = Math.round(artistFee * 0.05);
  const totalAmount = artistFee + platformFee;

  const [city, setCity] = useState(artist.city || 'Mumbai');
  const [venue, setVenue] = useState('');
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  });
  const [eventTime, setEventTime] = useState('19:30');
  const [eventType, setEventType] = useState(
    route.params?.initialEventType && EVENT_TYPES.includes(route.params.initialEventType)
      ? route.params.initialEventType
      : EVENT_TYPES[0]
  );
  const [customFunction, setCustomFunction] = useState('');
  const [durationHours, setDurationHours] = useState('2');
  const [guestCount, setGuestCount] = useState('100');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerMobile, setCustomerMobile] = useState(user?.mobile || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const handlePayAndBook = async (e) => {
    const cleanName = customerName.trim();
    const cleanMobile = normalizeIndianMobile(customerMobile);
    const cleanEmail = customerEmail.trim();
    if (!venue.trim() || !city.trim()) {
      return showAppAlert('Missing Details', 'Please enter event city and venue.', null, 'warning');
    }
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
        category: artist.categoryId || categoryTitle,
        city: city.trim(),
        venue: venue.trim(),
        eventDate,
        eventTime,
        eventType:
          eventType === 'Other Function' && customFunction.trim()
            ? customFunction.trim()
            : eventType,
        durationHours: Math.max(1, Number(durationHours) || 2),
        guestCount: Math.max(1, Number(guestCount) || 50),
        customerName: cleanName,
        customerMobile: cleanMobile,
        customerEmail: cleanEmail,
        notes: notes.trim(),
        artistFee,
        paymentMethod,
      });
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setUpiId('');
      setReceipt(res.data.showBooking);
    } catch (err) {
      showAppAlert(
        'Booking Failed',
        err.response?.data?.message || 'Unable to process show booking.',
        null,
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.topBar}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => navigation.goBack()}
        >
          <Feather name="chevron-left" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.topTitle, { color: colors.textPrimary }]}>Book Artist Show</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Artist Summary */}
          <View style={styles.artistBanner}>
            {!!(artist.image || artist.avatar) && (
              <Image
                source={{ uri: artist.image || artist.avatar }}
                style={styles.artistImg}
              />
            )}
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.artistName}>{artist.name}</Text>
              <Text style={styles.artistSub}>
                {artist.specialty || artist.role} • {categoryTitle}
              </Text>
              <Text style={styles.artistFee}>Program Fee: ₹{artistFee}</Text>
            </View>
          </View>

          {receipt ? (
            <View style={styles.receiptCard}>
              <Ionicons name="checkmark-circle" size={52} color="#22C55E" />
              <Text style={styles.receiptTitle}>Show Confirmed!</Text>
              <Text style={styles.receiptSub}>
                {receipt.artistName} is booked for your {receipt.eventType}.
              </Text>

              <View style={styles.receiptRows}>
                <Text style={styles.receiptRow}>Booking ID: {receipt.bookingCode}</Text>
                <Text style={styles.receiptRow}>Transaction ID: {receipt.transactionId}</Text>
                <Text style={styles.receiptRow}>Total Paid: ₹{receipt.totalAmount}</Text>
                <Text style={styles.receiptRow}>
                  Status: {receipt.paymentStatus?.toUpperCase()}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => navigation.popToTop()}
              >
                <Text style={styles.primaryBtnText}>Back to Home</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.card}>
                <Text style={styles.sectionLabel}>EVENT DETAILS</Text>

                <Text style={styles.label}>Event City *</Text>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Mumbai"
                  placeholderTextColor="#5C5C66"
                  style={styles.input}
                />

                <Text style={styles.label}>Venue / Hotel / Auditorium *</Text>
                <TextInput
                  value={venue}
                  onChangeText={setVenue}
                  placeholder="e.g. Taj Lands End, Bandra"
                  placeholderTextColor="#5C5C66"
                  style={styles.input}
                />

                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Date (YYYY-MM-DD) *</Text>
                    <TextInput
                      value={eventDate}
                      onChangeText={setEventDate}
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Time *</Text>
                    <TextInput
                      value={eventTime}
                      onChangeText={setEventTime}
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.label}>Event Type</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 6 }}
                >
                  {EVENT_TYPES.map((et) => {
                    const active = eventType === et;
                    return (
                      <TouchableOpacity
                        key={et}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => setEventType(et)}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                          {et}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {eventType === 'Other Function' && (
                  <>
                    <Text style={styles.label}>Specify Function / Occasion *</Text>
                    <TextInput
                      value={customFunction}
                      onChangeText={setCustomFunction}
                      placeholder="e.g. Housewarming, Baby Shower, Farewell"
                      placeholderTextColor="#5C5C66"
                      style={styles.input}
                    />
                  </>
                )}

                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Duration (Hrs)</Text>
                    <TextInput
                      value={durationHours}
                      onChangeText={setDurationHours}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Guests</Text>
                    <TextInput
                      value={guestCount}
                      onChangeText={setGuestCount}
                      keyboardType="numeric"
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.label}>Your Name *</Text>
                <TextInput
                  value={customerName}
                  onChangeText={setCustomerName}
                  placeholder="Full Name"
                  placeholderTextColor="#5C5C66"
                  style={styles.input}
                />

                <Text style={styles.label}>Mobile *</Text>
                <TextInput
                  value={customerMobile}
                  onChangeText={setCustomerMobile}
                  placeholder="10-digit mobile"
                  keyboardType="phone-pad"
                  placeholderTextColor="#5C5C66"
                  style={styles.input}
                />

                <Text style={styles.label}>Email *</Text>
                <TextInput
                  value={customerEmail}
                  onChangeText={setCustomerEmail}
                  placeholder="email@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#5C5C66"
                  style={styles.input}
                />

                <Text style={styles.label}>Special Requests</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Stage, sound or song preferences..."
                  placeholderTextColor="#5C5C66"
                  style={styles.input}
                />
              </View>

              {/* Payment Checkout Card */}
              <View style={styles.card}>
                <View style={styles.payHeader}>
                  <Text style={styles.sectionLabel}>PAYMENT CHECKOUT</Text>
                  <Ionicons name="shield-checkmark" size={16} color="#22C55E" />
                </View>

                <View style={styles.payGrid}>
                  {PAYMENT_METHODS.map((pm) => {
                    const active = paymentMethod === pm.id;
                    return (
                      <TouchableOpacity
                        key={pm.id}
                        style={[styles.payChip, active && styles.payChipActive]}
                        onPress={() => setPaymentMethod(pm.id)}
                      >
                        <Text style={[styles.payChipText, active && styles.payChipTextActive]}>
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
                    placeholder="Enter UPI ID (e.g. name@okicici)"
                    placeholderTextColor="#5C5C66"
                    autoCapitalize="none"
                    style={[styles.input, { marginTop: 10 }]}
                  />
                )}

                {paymentMethod === 'card' && (
                  <View style={{ marginTop: 10, gap: 8 }}>
                    <TextInput
                      value={cardNumber}
                      onChangeText={setCardNumber}
                      placeholder="Card Number"
                      keyboardType="numeric"
                      placeholderTextColor="#5C5C66"
                      style={styles.input}
                    />
                    <View style={styles.row2}>
                      <TextInput
                        value={cardExpiry}
                        onChangeText={setCardExpiry}
                        placeholder="MM/YY"
                        placeholderTextColor="#5C5C66"
                        style={[styles.input, { flex: 1 }]}
                      />
                      <TextInput
                        value={cardCvv}
                        onChangeText={setCardCvv}
                        placeholder="CVV"
                        secureTextEntry
                        keyboardType="numeric"
                        placeholderTextColor="#5C5C66"
                        style={[styles.input, { flex: 1 }]}
                      />
                    </View>
                  </View>
                )}

                <View style={styles.summaryBox}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Artist Program Fee</Text>
                    <Text style={styles.summaryVal}>₹{artistFee}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Platform Fee (5%)</Text>
                    <Text style={styles.summaryVal}>₹{platformFee}</Text>
                  </View>
                  <View style={[styles.summaryRow, { marginTop: 6 }]}>
                    <Text style={styles.totalLabel}>Total Payable</Text>
                    <Text style={styles.totalVal}>₹{totalAmount}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={handlePayAndBook}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator color="#000000" />
                  ) : (
                    <Text style={styles.primaryBtnText}>
                      {paymentMethod === 'pay_at_venue'
                        ? `Confirm Show (Pay ₹${totalAmount} at Venue)`
                        : `Pay ₹${totalAmount} & Book Show`}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#141418',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  scroll: { padding: 18, paddingBottom: 140 },
  artistBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121216',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(96,165,250,0.30)',
    marginBottom: 16,
  },
  artistImg: { width: 58, height: 58, borderRadius: 29 },
  artistName: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  artistSub: { color: '#8E8E98', fontSize: 12, marginTop: 2 },
  artistFee: { color: '#60A5FA', fontSize: 13, fontWeight: '700', marginTop: 3 },
  card: {
    backgroundColor: '#121216',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    marginBottom: 16,
  },
  sectionLabel: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  label: { color: '#D4D4DC', fontSize: 12, fontWeight: '600', marginTop: 10, marginBottom: 5 },
  input: {
    backgroundColor: '#1C1C22',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 44,
    color: '#FFFFFF',
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  row2: { flexDirection: 'row', gap: 10 },
  chip: {
    backgroundColor: '#1C1C22',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  chipActive: { backgroundColor: '#FFFFFF' },
  chipText: { color: '#A1A1AA', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#000000' },
  payHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  payGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  payChip: {
    width: '48.5%',
    backgroundColor: '#1C1C22',
    padding: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  payChipActive: { borderColor: '#60A5FA', backgroundColor: 'rgba(96,165,250,0.14)' },
  payChipText: { color: '#A1A1AA', fontSize: 12, fontWeight: '600' },
  payChipTextActive: { color: '#FFFFFF' },
  summaryBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.10)',
    gap: 4,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { color: '#8E8E98', fontSize: 12.5 },
  summaryVal: { color: '#D4D4DC', fontSize: 12.5, fontWeight: '600' },
  totalLabel: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  totalVal: { color: '#60A5FA', fontSize: 17, fontWeight: '800' },
  primaryBtn: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#000000', fontSize: 14, fontWeight: '700' },
  receiptCard: {
    backgroundColor: '#121216',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.35)',
  },
  receiptTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 10 },
  receiptSub: { color: '#A1A1AA', fontSize: 13, textAlign: 'center', marginTop: 4 },
  receiptRows: {
    width: '100%',
    backgroundColor: '#1C1C22',
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    gap: 6,
  },
  receiptRow: { color: '#E4E4E7', fontSize: 13, fontWeight: '600' },
});

export default BookShowScreen;

