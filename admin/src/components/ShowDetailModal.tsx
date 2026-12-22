import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  Ticket,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../services/api';

interface ShowDetailModalProps {
  show: any | null;
  onClose: () => void;
  onUpdated: () => void;
  onDelete: (show: any) => void;
}

export const ShowDetailModal: React.FC<ShowDetailModalProps> = ({
  show,
  onClose,
  onUpdated,
  onDelete,
}) => {
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  if (!show) return null;

  const isPass = String(show.eventType || '').toLowerCase().includes('live show pass');
  const id = show._id || show.id;

  const updateShow = async (payload: {
    status?: 'confirmed' | 'completed' | 'cancelled';
    paymentStatus?: 'paid' | 'pending';
  }) => {
    setErr('');
    setSaving(true);
    try {
      await adminApi.updateShowStatus(id, payload);
      onUpdated();
      onClose();
    } catch (e: any) {
      setErr(e.message || 'Failed to update show');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#141316] border border-white/15 rounded-2xl p-6 text-zinc-100 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-xs text-cyan-400">{show.bookingCode}</span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  isPass
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                    : 'bg-[#C65D32]/15 text-[#F08A5D] border border-[#C65D32]/30'
                }`}
              >
                {isPass ? <Ticket className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
                {isPass ? 'Live Show Ticket Pass' : 'Function Arrangement'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  show.status === 'completed'
                    ? 'bg-blue-500/15 text-blue-300'
                    : show.status === 'confirmed'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-red-500/15 text-red-400'
                }`}
              >
                {show.status}
              </span>
            </div>
            <h3 className="text-xl font-bold text-white">
              {show.artistName} — {show.eventType}
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5 capitalize">{show.category}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Venue & Event Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-black/45 border border-white/10 space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Event Details</p>
            <p className="flex items-center gap-1.5 text-zinc-200 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#C65D32]" />
              {show.venue}, {show.city}
            </p>
            <p className="flex items-center gap-1.5 text-zinc-300">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              {show.eventDate} at {show.eventTime} ({show.durationHours ?? 2} hrs)
            </p>
            <p className="flex items-center gap-1.5 text-zinc-300">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              {show.guestCount ?? 50} {isPass ? 'Passes / Guests' : 'Expected Guests'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-black/45 border border-white/10 space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">Customer Contact</p>
            <p className="text-sm font-semibold text-white">{show.customerName}</p>
            <p className="flex items-center gap-1.5 text-zinc-300 font-mono">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              {show.customerMobile}
            </p>
            <p className="flex items-center gap-1.5 text-zinc-300 font-mono truncate">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              {show.customerEmail}
            </p>
          </div>
        </div>

        {/* Fee Breakdown & Payment */}
        <div className="p-4 rounded-xl bg-black/45 border border-white/10 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-emerald-400" /> Payment &amp; Fee Breakdown
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                show.paymentStatus === 'paid'
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-amber-500/15 text-amber-400'
              }`}
            >
              {show.paymentStatus || 'pending'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
              <p className="text-[10px] text-zinc-400">Artist / Ticket Fee</p>
              <p className="font-mono font-bold text-sm mt-0.5">₹{show.artistFee ?? 0}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
              <p className="text-[10px] text-zinc-400">Platform Fee (5%)</p>
              <p className="font-mono font-bold text-sm mt-0.5">₹{show.platformFee ?? 0}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-[10px] text-emerald-300">Total Amount</p>
              <p className="font-mono font-bold text-sm text-emerald-400 mt-0.5">₹{show.totalAmount ?? 0}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 font-mono text-[11px] text-zinc-400">
            <span>Method: <strong className="text-zinc-200 uppercase">{show.paymentMethod}</strong></span>
            <span>TXN: <strong className="text-zinc-200">{show.transactionId}</strong></span>
          </div>
        </div>

        {show.notes && (
          <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 text-xs">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Customer Notes</p>
            <p className="text-zinc-200">{show.notes}</p>
          </div>
        )}

        {err && (
          <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2.5 rounded-lg">
            {err}
          </p>
        )}

        {/* Admin Actions */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {show.status !== 'confirmed' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => updateShow({ status: 'confirmed' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Show
              </button>
            )}
            {show.status !== 'completed' && show.status !== 'cancelled' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => updateShow({ status: 'completed' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
              </button>
            )}
            {show.status !== 'cancelled' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => updateShow({ status: 'cancelled' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" /> Cancel Show
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                updateShow({ paymentStatus: show.paymentStatus === 'paid' ? 'pending' : 'paid' })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <CreditCard className="w-3.5 h-3.5 text-amber-400" />
              {show.paymentStatus === 'paid' ? 'Mark Payment Pending' : 'Mark Payment Paid'}
            </button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => {
              onClose();
              onDelete(show);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 hover:bg-red-500/20 text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
};

