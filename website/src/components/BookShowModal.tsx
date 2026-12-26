import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { apiService, type LiveArtistItem } from '../services/api';
import {
  getTodayDateInputValue,
  normalizeIndianMobile,
  parseScheduledDateTime,
  validateEmail,
  validateIndianMobile,
  validateName,
  validatePaymentInput,
} from '../utils/validation';

interface BookShowModalProps {
  artist: LiveArtistItem | null;
  user: any;
  initialEventType?: string;
  onClose: () => void;
  onRequireAuth: () => void;
  onShowBooked: (showBooking: any) => void;
}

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
  { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
  { id: 'card', label: 'Credit / Debit Card' },
  { id: 'netbanking', label: 'Net Banking' },
  { id: 'pay_at_venue', label: 'Pay at Venue' },
];

const parseNumericPrice = (priceStr: string): number => {
  const digits = String(priceStr || '').replace(/[^\d]/g, '');
  const n = Number(digits);
  return n > 0 ? n : 15000;
};

const FloatingField: React.FC<{
  label: string;
  hasValue: boolean;
  className?: string;
  children: (bind: {
    onFocus: () => void;
    onBlur: () => void;
    className: string;
  }) => React.ReactNode;
}> = ({ label, hasValue, className = '', children }) => {
  const [focused, setFocused] = useState(false);
  const floated = focused || hasValue;
  return (
    <div className={`relative ${className}`}>
      {children({
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
        className:
          'w-full h-12 px-3 pt-2 bg-[#11100F] border border-[#C9B99A]/25 focus:border-[#C65D32] outline-none text-sm text-[#F2E9D8] transition-colors',
      })}
      <span
        className={`pointer-events-none absolute left-2.5 transition-all duration-200 ${
          floated
            ? '-top-2 px-1 bg-[#1B1917] font-mono text-[10px] uppercase tracking-[0.14em] text-[#C65D32]'
            : 'top-3.5 px-0.5 text-sm text-[#C9B99A]/70'
        }`}
      >
        {label}
      </span>
    </div>
  );
};

export const BookShowModal: React.FC<BookShowModalProps> = ({
  artist,
  user,
  initialEventType,
  onClose,
  onRequireAuth,
  onShowBooked,
}) => {
  const [city, setCity] = useState('Mumbai');
  const [venue, setVenue] = useState('');
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  });
  const [eventTime, setEventTime] = useState('19:30');
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [customFunction, setCustomFunction] = useState('');
  const [durationHours, setDurationHours] = useState(2);
  const [guestCount, setGuestCount] = useState(100);
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<any>(null);

  useEffect(() => {
    if (artist) {
      setCity(artist.city || 'Mumbai');
      setReceipt(null);
      setError('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setUpiId('');
      if (initialEventType && EVENT_TYPES.includes(initialEventType)) {
        setEventType(initialEventType);
      } else {
        setEventType(EVENT_TYPES[0]);
      }
    }
  }, [artist, initialEventType]);

  useEffect(() => {
    if (!artist) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [artist, onClose]);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setCustomerMobile((prev) => prev || normalizeIndianMobile(user.mobile || ''));
      setCustomerEmail((prev) => prev || user.email || '');
    } else {
      setCustomerName('');
      setCustomerMobile('');
      setCustomerEmail('');
    }
  }, [user]);

  if (!artist) return null;

  const artistFee = parseNumericPrice(artist.price);
  const platformFee = Math.round(artistFee * 0.05);
  const totalAmount = artistFee + platformFee;

  const handlePayAndBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      onRequireAuth();
      return;
    }

    const cleanName = customerName.trim();
    const cleanMobile = normalizeIndianMobile(customerMobile);
    const cleanEmail = customerEmail.trim();
    const scheduledDt = parseScheduledDateTime(eventDate, eventTime);

    if (!city.trim() || !venue.trim()) {
      return setError('Please enter event city and venue.');
    }
    if (!scheduledDt || scheduledDt.getTime() <= Date.now()) {
      return setError('Event date and time must be in the future.');
    }
    if (!validateName(cleanName)) {
      return setError('Please enter your full name (at least 2 characters).');
    }
    if (!validateIndianMobile(cleanMobile)) {
      return setError('Please enter a valid 10-digit Indian mobile number.');
    }
    if (!validateEmail(cleanEmail)) {
      return setError('Please enter a valid email address.');
    }

    const paymentError = validatePaymentInput({
      paymentMethod,
      upiId,
      cardNumber,
      cardExpiry,
      cardCvv,
    });
    if (paymentError) {
      return setError(paymentError);
    }

    setSubmitting(true);
    try {
      const res = await apiService.bookShow({
        artistId: artist.id,
        artistName: artist.name,
        category: artist.categoryId || artist.category,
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
      onShowBooked(res.data.showBooking);
    } catch (err: any) {
      setError(err.message || 'Payment / show booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32]">
              Book Artist Program • Direct Checkout
            </p>
            <h3 className="font-display text-3xl font-medium">Book {artist.name} Show</h3>
            <p className="text-xs text-[#C9B99A] mt-0.5">{artist.role} • {artist.city}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 bg-[#11100F] border border-[#22C55E]/40 space-y-4 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#4ADE80] mx-auto" />
            <h4 className="font-display text-3xl">Show Confirmed!</h4>
            <p className="text-sm text-[#C9B99A]">
              {receipt.artistName} is booked for your {receipt.eventType}.
            </p>
            <div className="grid grid-cols-2 gap-3 text-left p-4 bg-[#1B1917] border border-[#C9B99A]/15 font-mono text-xs">
              <div><span className="text-[#C9B99A]">Booking ID:</span> {receipt.bookingCode}</div>
              <div><span className="text-[#C9B99A]">Txn ID:</span> {receipt.transactionId}</div>
              <div><span className="text-[#C9B99A]">Amount:</span> ₹{receipt.totalAmount}</div>
              <div><span className="text-[#C9B99A]">Payment:</span> {receipt.paymentStatus.toUpperCase()}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-[#C65D32] text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handlePayAndBook} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FloatingField label="Event City *" hasValue={Boolean(city)}>
                {(bind) => (
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    {...bind}
                  />
                )}
              </FloatingField>

              <FloatingField label="Venue / Hotel / Auditorium *" hasValue={Boolean(venue)}>
                {(bind) => (
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    required
                    {...bind}
                  />
                )}
              </FloatingField>

              <FloatingField label="Event Date *" hasValue={Boolean(eventDate)}>
                {(bind) => (
                  <input
                    type="date"
                    min={getTodayDateInputValue()}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    {...bind}
                  />
                )}
              </FloatingField>

              <FloatingField label="Start Time *" hasValue={Boolean(eventTime)}>
                {(bind) => (
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    required
                    {...bind}
                  />
                )}
              </FloatingField>

              <FloatingField label="Event Type" hasValue={Boolean(eventType)}>
                {(bind) => (
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    {...bind}
                  >
                    {EVENT_TYPES.map((et) => (
                      <option key={et} value={et}>{et}</option>
                    ))}
                  </select>
                )}
              </FloatingField>

              {eventType === 'Other Function' && (
                <FloatingField label="Specify Function / Occasion *" hasValue={Boolean(customFunction)}>
                  {(bind) => (
                    <input
                      type="text"
                      value={customFunction}
                      onChange={(e) => setCustomFunction(e.target.value)}
                      required
                      {...bind}
                    />
                  )}
                </FloatingField>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <FloatingField label="Duration (Hours)" hasValue={durationHours !== undefined && durationHours !== null}>
                  {(bind) => (
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value) || 2)}
                      {...bind}
                    />
                  )}
                </FloatingField>

                <FloatingField label="Expected Guests" hasValue={guestCount !== undefined && guestCount !== null}>
                  {(bind) => (
                    <input
                      type="number"
                      min={10}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value) || 50)}
                      {...bind}
                    />
                  )}
                </FloatingField>
              </div>

              <FloatingField label="Your Full Name *" hasValue={Boolean(customerName)}>
                {(bind) => (
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    {...bind}
                  />
                )}
              </FloatingField>

              <FloatingField label="Mobile (10 digits) *" hasValue={Boolean(customerMobile)}>
                {(bind) => (
                  <input
                    type="tel"
                    maxLength={14}
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(normalizeIndianMobile(e.target.value))}
                    required
                    {...bind}
                  />
                )}
              </FloatingField>

              <FloatingField label="Email *" hasValue={Boolean(customerEmail)} className="sm:col-span-2">
                {(bind) => (
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    {...bind}
                  />
                )}
              </FloatingField>

              <FloatingField
                label="Stage / Sound / Song requests (optional)"
                hasValue={Boolean(notes)}
                className="sm:col-span-2"
              >
                {(bind) => (
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    {...bind}
                  />
                )}
              </FloatingField>
            </div>

            {/* Payment Integration Section */}
            <div className="p-4 bg-[#11100F] border border-[#C9B99A]/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C65D32]">
                  <CreditCard className="w-4 h-4" />
                  Payment Checkout
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#C9B99A]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4ADE80]" />
                  Secured
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-2.5 text-left text-xs border transition-colors cursor-pointer ${
                      paymentMethod === pm.id
                        ? 'border-[#C65D32] bg-[#C65D32]/15 text-[#F2E9D8]'
                        : 'border-[#C9B99A]/20 text-[#C9B99A]'
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>

              {paymentMethod === 'upi' && (
                <input
                  type="text"
                  placeholder="Enter UPI ID (e.g. name@okicici)"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full h-10 px-3 bg-[#1B1917] border border-[#C9B99A]/25 text-sm"
                />
              )}

              {paymentMethod === 'card' && (
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Card Number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="col-span-3 sm:col-span-1 h-10 px-3 bg-[#1B1917] border border-[#C9B99A]/25 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="h-10 px-3 bg-[#1B1917] border border-[#C9B99A]/25 text-sm"
                  />
                  <input
                    type="password"
                    placeholder="CVV"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="h-10 px-3 bg-[#1B1917] border border-[#C9B99A]/25 text-sm"
                  />
                </div>
              )}

              <div className="pt-2 border-t border-[#C9B99A]/10 text-xs font-mono space-y-1">
                <div className="flex justify-between text-[#C9B99A]">
                  <span>Artist Program Fee</span>
                  <span>₹{artistFee}</span>
                </div>
                <div className="flex justify-between text-[#C9B99A]">
                  <span>Platform &amp; Concierge Fee (5%)</span>
                  <span>₹{platformFee}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#F2E9D8] pt-1">
                  <span>Total Payable</span>
                  <span>₹{totalAmount}</span>
                </div>
              </div>
            </div>

            {error && <p className="text-xs text-[#EF4444]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer"
            >
              {submitting
                ? 'Processing Payment...'
                : !user
                ? 'Sign In to Pay & Book Show'
                : paymentMethod === 'pay_at_venue'
                ? `Confirm Show (Pay ₹${totalAmount} at Venue)`
                : `Pay ₹${totalAmount} & Book Show`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

