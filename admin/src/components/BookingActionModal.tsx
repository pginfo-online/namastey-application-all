import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Plane, Sparkles, Star, Users, X } from 'lucide-react';
import { adminApi } from '../services/api';

interface BookingActionModalProps {
  booking: any | null;
  onClose: () => void;
  onUpdated: () => void;
}

const STATUSES = [
  'pending',
  'under_review',
  'quotation_sent',
  'quotation_accepted',
  'confirmed',
  'operations_assigned',
  'team_on_the_way',
  'in_progress',
  'completed',
  'cancelled',
];

export const BookingActionModal: React.FC<BookingActionModalProps> = ({
  booking,
  onClose,
  onUpdated,
}) => {
  const [quotePrice, setQuotePrice] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [greeterName, setGreeterName] = useState('');
  const [greeterPhone, setGreeterPhone] = useState('');
  const [status, setStatus] = useState('pending');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (booking) {
      setQuotePrice(String(booking.quotation?.price || booking.totalAmount || ''));
      setQuoteNotes(booking.quotation?.notes || '');
      setGreeterName(booking.operations?.assignedName || '');
      setGreeterPhone(booking.operations?.assignedPhone || '');
      setStatus(booking.status || 'pending');
      setComment('');
      setErr('');
    }
  }, [booking]);

  if (!booking) return null;
  const id = booking._id || booking.id;

  const runAction = async (fn: () => Promise<any>) => {
    setErr('');
    setSaving(true);
    try {
      await fn();
      onUpdated();
      onClose();
    } catch (e: any) {
      setErr(e.message || 'Action failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#141316] border border-white/15 rounded-2xl p-6 text-zinc-100 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#F08A5D]">{booking.bookingId}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold uppercase">
                {String(booking.status || '').replace(/_/g, ' ')}
              </span>
            </div>
            <h3 className="text-xl font-bold mt-0.5">{booking.package?.name || 'Welcome Booking'}</h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              {booking.customerName} • {booking.customerMobile} • {booking.customerEmail}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Full Route & Schedule Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-black/45 border border-white/10 space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Journey &amp; Timing</p>
            <p className="flex items-start gap-1.5 text-zinc-200 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#C65D32] shrink-0 mt-0.5" />
              <span>
                {booking.fromCity} ({booking.fromArea}) → {booking.toCity} ({booking.toArea})
              </span>
            </p>
            {(booking.pickupAddress || booking.dropAddress) && (
              <p className="text-zinc-400 text-[11px]">
                {booking.pickupAddress ? `Pickup: ${booking.pickupAddress}` : ''}{' '}
                {booking.dropAddress ? `• Drop: ${booking.dropAddress}` : ''}
              </p>
            )}
            <p className="flex items-center gap-1.5 text-zinc-300">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              {booking.scheduledDate ? new Date(booking.scheduledDate).toLocaleDateString() : 'TBD'}
              <Clock className="w-3.5 h-3.5 text-cyan-400 ml-2" />
              {booking.scheduledTime || 'TBD'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-zinc-300">
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-amber-400" /> {booking.numberOfGuests ?? 1} Guests
              </span>
              {booking.flightNumber && (
                <span className="inline-flex items-center gap-1 font-mono">
                  <Plane className="w-3.5 h-3.5 text-emerald-400" /> {booking.flightNumber}
                </span>
              )}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-black/45 border border-white/10 space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Theme, Add-ons &amp; Pricing</p>
            <p className="text-zinc-200">
              <span className="text-zinc-400">Package:</span> ₹{booking.packagePrice ?? booking.package?.price ?? 0}
              {' • '}
              <span className="text-zinc-400">Add-ons:</span> ₹{booking.addonsTotal ?? 0}
            </p>
            <p className="text-sm font-mono font-bold text-emerald-400">
              Total Estimate: ₹{booking.totalAmount ?? 0}
            </p>
            {booking.culturalTheme?.name && (
              <p className="flex items-center gap-1.5 text-[#F08A5D]">
                <Sparkles className="w-3.5 h-3.5" /> Theme: {booking.culturalTheme.name}
              </p>
            )}
            {Array.isArray(booking.addons) && booking.addons.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {booking.addons.map((ad: any, idx: number) => (
                  <span key={ad.id || idx} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px]">
                    {ad.name} (₹{ad.price})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {(booking.vipRequirements || booking.specialInstructions || booking.companyName) && (
          <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 text-xs space-y-1">
            {booking.companyName && (
              <p><span className="text-zinc-400">Company / Organization:</span> {booking.companyName}</p>
            )}
            {booking.vipRequirements && (
              <p><span className="text-zinc-400">VIP Requirements:</span> {booking.vipRequirements}</p>
            )}
            {booking.specialInstructions && (
              <p><span className="text-zinc-400">Notes / Instructions:</span> {booking.specialInstructions}</p>
            )}
          </div>
        )}

        {booking.feedback && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Customer Feedback: {booking.feedback.rating}/5
              </p>
              {booking.feedback.text && <p className="text-zinc-200 mt-0.5">{booking.feedback.text}</p>}
            </div>
          </div>
        )}

        {err && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2.5 rounded-lg">{err}</p>}

        {/* Send Quotation */}
        <div className="p-4 rounded-xl bg-zinc-900/70 border border-white/10 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">1. Send / Update Quotation</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="number"
              value={quotePrice}
              onChange={(e) => setQuotePrice(e.target.value)}
              placeholder="Quotation Price (₹)"
              className="h-10 px-3 rounded-lg bg-black/50 border border-white/10 text-sm"
            />
            <input
              type="text"
              value={quoteNotes}
              onChange={(e) => setQuoteNotes(e.target.value)}
              placeholder="Quotation notes"
              className="h-10 px-3 rounded-lg bg-black/50 border border-white/10 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => runAction(() => adminApi.sendQuotation(id, Number(quotePrice), quoteNotes))}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            Send Quotation
          </button>
        </div>

        {/* Assign Operations Greeter */}
        <div className="p-4 rounded-xl bg-zinc-900/70 border border-white/10 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">2. Assign Operations Greeter</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={greeterName}
              onChange={(e) => setGreeterName(e.target.value)}
              placeholder="Greeter Name"
              className="h-10 px-3 rounded-lg bg-black/50 border border-white/10 text-sm"
            />
            <input
              type="text"
              value={greeterPhone}
              onChange={(e) => setGreeterPhone(e.target.value)}
              placeholder="Greeter Phone"
              className="h-10 px-3 rounded-lg bg-black/50 border border-white/10 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => runAction(() => adminApi.assignTeam(id, greeterName, greeterPhone))}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            Assign Team
          </button>
        </div>

        {/* Update Status */}
        <div className="p-4 rounded-xl bg-zinc-900/70 border border-white/10 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">3. Update Fulfillment Status</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 px-3 rounded-lg bg-black/50 border border-white/10 text-sm"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
            </select>
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Timeline comment (optional)"
              className="h-10 px-3 rounded-lg bg-black/50 border border-white/10 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => runAction(() => adminApi.updateBookingStatus(id, status, comment))}
            className="px-4 py-2 rounded-lg bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            Update Status
          </button>
        </div>

        {/* Timeline History */}
        {Array.isArray(booking.timeline) && booking.timeline.length > 0 && (
          <div className="p-4 rounded-xl bg-black/35 border border-white/10 space-y-2">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Activity Timeline</p>
            <div className="space-y-1.5">
              {booking.timeline.map((t: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-[11px] py-1 border-b border-white/5 last:border-0">
                  <span>
                    <strong className="uppercase font-mono text-zinc-200">{String(t.status || '').replace(/_/g, ' ')}</strong>
                    {t.comment ? <span className="text-zinc-400"> — {t.comment}</span> : null}
                  </span>
                  <span className="text-zinc-500 font-mono">
                    {t.updatedAt ? new Date(t.updatedAt).toLocaleString() : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
