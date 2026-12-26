import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, CreditCard, MapPin, ShieldCheck, Ticket, X } from 'lucide-react';
import { apiService, type LiveArtistItem } from '../services/api';
import {
  normalizeIndianMobile,
  validateEmail,
  validateIndianMobile,
  validateName,
  validatePaymentInput,
} from '../utils/validation';

interface AttendShowModalProps {
  artist: LiveArtistItem | null;
  user: any;
  onClose: () => void;
  onRequireAuth: () => void;
  onShowBooked?: (showBooking: any) => void;
}

const PASS_TIERS = [
  { id: 'general', label: 'General Entry', price: 799, perk: 'Standing / Open Lawn Access' },
  { id: 'vip', label: 'VIP Lounge', price: 1999, perk: 'Reserved Seating + Refreshments' },
  { id: 'backstage', label: 'Meet & Greet', price: 3999, perk: 'Front Row + Photo with Artist' },
];

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
  { id: 'card', label: 'Credit / Debit Card' },
  { id: 'netbanking', label: 'Net Banking' },
  { id: 'pay_at_venue', label: 'Pay at Venue' },
];

export const AttendShowModal: React.FC<AttendShowModalProps> = ({
  artist,
  user,
  onClose,
  onRequireAuth,
  onShowBooked,
}) => {
  const [selectedTier, setSelectedTier] = useState(PASS_TIERS[0]);
  const [passes, setPasses] = useState(2);
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [email, setEmail] = useState(user?.email || '');

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<any>(null);

  useEffect(() => {
    if (user) {
      setName((prev: string) => prev || user.name || '');
      setMobile((prev: string) => prev || normalizeIndianMobile(user.mobile || ''));
      setEmail((prev: string) => prev || user.email || '');
    } else {
      setName('');
      setMobile('');
      setEmail('');
    }
  }, [user]);

  useEffect(() => {
    if (artist) {
      setReceipt(null);
      setError('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setUpiId('');
    }
  }, [artist]);

  useEffect(() => {
    if (!artist) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [artist, onClose]);

  if (!artist) return null;

  const ticketSubtotal = selectedTier.price * passes;
  const convenienceFee = Math.round(ticketSubtotal * 0.05);
  const total = ticketSubtotal + convenienceFee;

  const showDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  })();

  const handlePayAndReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      onRequireAuth();
      return;
    }

    const cleanName = name.trim();
    const cleanMobile = normalizeIndianMobile(mobile);
    const cleanEmail = email.trim();

    if (!validateName(cleanName)) {
      return setError('Please enter attendee full name (at least 2 characters).');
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
        category: artist.categoryId || artist.category || 'live-show',
        city: artist.city || 'Mumbai',
        venue: `${artist.city || 'Mumbai'} Arena Live Stage`,
        eventDate: showDate,
        eventTime: '20:00',
        eventType: `Live Show Pass (${selectedTier.label})`,
        durationHours: 3,
        guestCount: passes,
        customerName: cleanName,
        customerMobile: cleanMobile,
        customerEmail: cleanEmail,
        notes: `Ticket Tier: ${selectedTier.label} x ${passes}`,
        artistFee: ticketSubtotal,
        paymentMethod,
      });
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setUpiId('');
      setReceipt(res.data.showBooking);
      onShowBooked?.(res.data.showBooking);
    } catch (err: any) {
      setError(err.message || 'Ticket booking / payment failed.');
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
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8] rounded-sm shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32] inline-flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5" />
              Attend Live Show • Ticket Checkout
            </p>
            <h3 className="font-display text-3xl font-medium mt-0.5">{artist.name} Live</h3>
            <p className="text-xs text-[#C9B99A] mt-0.5 inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#C65D32]" />
                {artist.city} Arena
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#C65D32]" />
                {showDate} • 8:00 PM
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 bg-[#11100F] border border-[#22C55E]/40 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#4ADE80] mx-auto" />
            <h4 className="font-display text-3xl font-medium">Tickets Confirmed!</h4>
            <p className="text-sm text-[#C9B99A]">
              {passes} × {selectedTier.label} for {artist.name} Live
            </p>
            <div className="grid grid-cols-2 gap-3 text-left p-4 bg-[#1B1917] border border-[#C9B99A]/15 font-mono text-xs">
              <div><span className="text-[#C9B99A]">Pass Code:</span> {receipt.bookingCode}</div>
              <div><span className="text-[#C9B99A]">Txn ID:</span> {receipt.transactionId}</div>
              <div><span className="text-[#C9B99A]">Amount:</span> ₹{receipt.totalAmount}</div>
              <div><span className="text-[#C9B99A]">Payment:</span> {receipt.paymentStatus?.toUpperCase()}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-mono uppercase tracking-[0.18em] cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handlePayAndReserve} className="space-y-4">
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9B99A]">
                1. Select Ticket Tier
              </p>
              {PASS_TIERS.map((tier) => {
                const active = selectedTier.id === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    className={`w-full text-left p-3.5 border transition-colors cursor-pointer flex items-center justify-between ${
                      active
                        ? 'bg-[#11100F] border-[#C65D32]'
                        : 'bg-[#11100F]/60 border-[#C9B99A]/20 hover:border-[#C9B99A]/45'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F2E9D8]">{tier.label}</p>
                      <p className="text-xs text-[#C9B99A]/75">{tier.perk}</p>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#C65D32]">
                      ₹{tier.price}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="number"
                min={1}
                max={10}
                value={passes}
                onChange={(e) => setPasses(Math.max(1, Number(e.target.value) || 1))}
                placeholder="Tickets *"
                required
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm"
              />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name *"
                required
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm"
              />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Mobile *"
                required
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email *"
                required
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm"
              />
            </div>

            {/* Payment Method */}
            <div className="p-4 bg-[#11100F] border border-[#C9B99A]/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C65D32] inline-flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" /> Payment Method
                </span>
                <span className="font-mono text-[10px] text-[#C9B99A] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#4ADE80]" /> 256-bit Secured
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-2.5 text-left text-xs border cursor-pointer transition-colors ${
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
            </div>

            <div className="p-3.5 bg-[#11100F] border border-[#C9B99A]/20 space-y-1 text-xs">
              <div className="flex justify-between text-[#C9B99A]">
                <span>Tickets ({passes} × ₹{selectedTier.price})</span>
                <span>₹{ticketSubtotal}</span>
              </div>
              <div className="flex justify-between text-[#C9B99A]">
                <span>Convenience Fee (5%)</span>
                <span>₹{convenienceFee}</span>
              </div>
              <div className="flex justify-between font-bold text-[#F2E9D8] text-sm pt-1 border-t border-[#C9B99A]/15">
                <span>Total Payable</span>
                <span className="font-mono">₹{total}</span>
              </div>
            </div>

            {error && <p className="text-xs text-[#F87171]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold uppercase tracking-[0.18em] text-[#F2E9D8] cursor-pointer transition-colors disabled:opacity-60"
            >
              {submitting
                ? 'Processing Payment...'
                : paymentMethod === 'pay_at_venue'
                ? `Reserve ${passes} Ticket${passes > 1 ? 's' : ''} • ₹${total}`
                : `Pay ₹${total} & Book Ticket${passes > 1 ? 's' : ''}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
