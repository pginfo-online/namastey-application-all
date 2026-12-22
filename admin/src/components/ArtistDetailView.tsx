import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit3,
  Globe,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../services/api';

const CATEGORIES = [
  'singer',
  'music-band',
  'dj',
  'musician',
  'comedian',
  'dancer',
  'emcee',
  'celebrity',
  'variety-artist',
  'speaker',
  'magician',
  'devotional',
];

interface ArtistDetailViewProps {
  artist: any;
  artistShows?: any[];
  onBack: () => void;
  onUpdateApproval: (
    id: string,
    status: 'approved' | 'rejected' | 'pending',
    rejectionReason?: string
  ) => Promise<void>;
  onArtistUpdated: (updated: any) => void;
  onDelete: (artist: any) => void;
}

export const ArtistDetailView: React.FC<ArtistDetailViewProps> = ({
  artist,
  artistShows = [],
  onBack,
  onUpdateApproval,
  onArtistUpdated,
  onDelete,
}) => {
  const [rejectionReason, setRejectionReason] = useState(artist?.rejectionReason || '');
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState('');

  const [displayName, setDisplayName] = useState(artist?.displayName || '');
  const [specialty, setSpecialty] = useState(artist?.specialty || '');
  const [category, setCategory] = useState(artist?.category || 'singer');
  const [city, setCity] = useState(artist?.city || '');
  const [basePrice, setBasePrice] = useState(String(artist?.basePrice ?? 15000));
  const [experienceYears, setExperienceYears] = useState(String(artist?.experienceYears ?? 0));
  const [rating, setRating] = useState(String(artist?.rating ?? 5));
  const [welcomesHosted, setWelcomesHosted] = useState(String(artist?.welcomesHosted ?? 0));
  const [isAvailable, setIsAvailable] = useState(Boolean(artist?.isAvailable));

  useEffect(() => {
    if (artist) {
      setRejectionReason(artist.rejectionReason || '');
      setDisplayName(artist.displayName || '');
      setSpecialty(artist.specialty || '');
      setCategory(artist.category || 'singer');
      setCity(artist.city || '');
      setBasePrice(String(artist.basePrice ?? 15000));
      setExperienceYears(String(artist.experienceYears ?? 0));
      setRating(String(artist.rating ?? 5));
      setWelcomesHosted(String(artist.welcomesHosted ?? 0));
      setIsAvailable(Boolean(artist.isAvailable));
      setEditError('');
    }
  }, [artist]);

  if (!artist) return null;

  const handleAction = async (status: 'approved' | 'rejected' | 'pending') => {
    setSubmitting(true);
    try {
      await onUpdateApproval(artist._id, status, status === 'rejected' ? rejectionReason : '');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    setSubmitting(true);
    try {
      const res = await adminApi.updateArtistDetails(artist._id, {
        displayName,
        specialty,
        category,
        city,
        basePrice: Number(basePrice),
        experienceYears: Number(experienceYears),
        rating: Number(rating),
        welcomesHosted: Number(welcomesHosted),
        isAvailable,
      });
      if (res.data?.artist) {
        onArtistUpdated(res.data.artist);
      }
      setEditing(false);
    } catch (err: any) {
      setEditError(err.message || 'Failed to update artist profile');
    } finally {
      setSubmitting(false);
    }
  };

  const totalShowRevenue = artistShows
    .filter((s) => s.status !== 'cancelled')
    .reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);

  const statusBadge =
    artist.approvalStatus === 'approved'
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : artist.approvalStatus === 'rejected'
      ? 'bg-red-500/15 text-red-400 border-red-500/30'
      : 'bg-amber-500/15 text-amber-400 border-amber-500/30';

  return (
    <div className="space-y-6">
      {/* Top Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141316] border border-white/10 hover:border-white/25 text-xs font-semibold text-zinc-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Artists
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300 hover:bg-blue-600/30 text-xs font-semibold cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {editing ? 'Cancel Edit' : 'Edit Artist'}
          </button>
          <span className={`px-3 py-1 rounded-full border text-xs font-bold uppercase ${statusBadge}`}>
            {artist.approvalStatus}
          </span>
          <span
            className={`px-3 py-1 rounded-full border text-xs font-semibold ${
              artist.isAvailable
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/25'
            }`}
          >
            {artist.isAvailable ? 'Online / Available' : 'Offline'}
          </span>
        </div>
      </div>

      {/* Inline Admin Edit Form */}
      {editing && (
        <form
          onSubmit={handleSaveDetails}
          className="bg-[#141316] border border-blue-500/30 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Edit Artist Listing &amp; Pricing</h3>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="accent-emerald-500"
              />
              Available for Live Bookings
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Display Name</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Specialty</label>
              <input
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Base Price (₹)</label>
              <input
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Experience (yrs)</label>
              <input
                type="number"
                step="0.5"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Rating (1-5)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1">Welcomes Hosted</label>
              <input
                type="number"
                value={welcomesHosted}
                onChange={(e) => setWelcomesHosted(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
          </div>

          {editError && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 p-2.5 rounded-lg">
              {editError}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save Changes
            </button>
          </div>
        </form>
      )}

      {/* Hero Profile Summary */}
      <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row gap-6">
        <img
          src={artist.photo?.url}
          alt={artist.displayName}
          className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl object-cover border border-white/15 shrink-0 bg-black/40"
        />

        <div className="flex-1 space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-500/15 text-blue-400 font-mono text-[11px] uppercase">
                {artist.category}
              </span>
              {artist.isProfileComplete && (
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-mono text-[11px] uppercase">
                  Profile Complete
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[11px] uppercase">
                {artistShows.length} Shows • ₹{totalShowRevenue}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">{artist.displayName}</h2>
            <p className="text-sm text-[#F08A5D] font-medium mt-0.5">{artist.specialty}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-400" /> Base Price
              </p>
              <p className="text-lg font-mono font-bold mt-0.5">₹{artist.basePrice}</p>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> City
              </p>
              <p className="text-lg font-bold mt-0.5 truncate">{artist.city}</p>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-purple-400" /> Experience
              </p>
              <p className="text-lg font-bold mt-0.5">{artist.experienceYears ?? 0} yrs</p>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400" /> Rating
              </p>
              <p className="text-lg font-bold mt-0.5">
                {Number(artist.rating ?? 5).toFixed(1)} ({artist.welcomesHosted ?? 0} hosted)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Bio, Specialties, Languages, Booked Shows */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-mono">
              Biography &amp; Performance Description
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {artist.bio || 'No biography provided.'}
            </p>
          </div>

          <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-4">
            <div>
              <h4 className="text-xs font-mono uppercase text-zinc-400 flex items-center gap-1.5 mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-400" /> Specialties
              </h4>
              <div className="flex flex-wrap gap-2">
                {(artist.specialties?.length ? artist.specialties : ['Not specified']).map((sp: string) => (
                  <span
                    key={sp}
                    className="px-3 py-1 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200"
                  >
                    {sp}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10">
              <h4 className="text-xs font-mono uppercase text-zinc-400 flex items-center gap-1.5 mb-2.5">
                <Globe className="w-3.5 h-3.5 text-blue-400" /> Languages
              </h4>
              <div className="flex flex-wrap gap-2">
                {(artist.languages?.length ? artist.languages : ['Not specified']).map((lang: string) => (
                  <span
                    key={lang}
                    className="px-3 py-1 rounded-lg bg-black/50 border border-white/10 text-xs text-zinc-200"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Shows Booked for this Artist */}
          <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-mono flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-cyan-400" /> Booked Shows &amp; Passes ({artistShows.length})
            </h3>
            {artistShows.length === 0 ? (
              <p className="text-xs text-zinc-500">No show bookings or passes recorded for this artist yet.</p>
            ) : (
              <div className="space-y-2.5">
                {artistShows.map((s) => (
                  <div key={s._id} className="p-3 rounded-xl bg-black/45 border border-white/10 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-white">{s.eventType}</p>
                      <p className="text-zinc-400">{s.customerName} • {s.venue}, {s.city} • {s.eventDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold text-emerald-400">₹{s.totalAmount}</p>
                      <p className="text-[10px] uppercase text-zinc-400">{s.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Linked User Account + Admin Approval Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-mono flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" /> Registered User Account
            </h3>
            {artist.user ? (
              <div className="space-y-2.5 text-xs pt-1">
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-zinc-400">Account Name</span>
                  <span className="font-semibold text-white">{artist.user.name}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> Email
                  </span>
                  <span className="font-mono text-zinc-200">{artist.user.email}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Mobile
                  </span>
                  <span className="font-mono text-zinc-200 inline-flex items-center gap-1.5">
                    {artist.user.mobile}
                    {artist.user.isMobileVerified && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px]">
                        OTP Verified
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-zinc-400">Account Status</span>
                  <span className={artist.user.isActive ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                    {artist.user.isActive ? 'Active' : 'Suspended'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-zinc-500">No linked user account details available.</p>
            )}
          </div>

          {/* Admin Verification & Approval Box */}
          <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider font-mono flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Admin Verification Decision
            </h3>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                Rejection / Review Note (optional, shown if rejected)
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Please upload a clearer portrait photo or update base pricing..."
                className="w-full p-3 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:border-blue-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleAction('approved')}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve Artist
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleAction('rejected')}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-red-600/20 border border-red-500/40 text-red-400 hover:bg-red-600/30 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <XCircle className="w-4 h-4" />
                Reject Artist
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleAction('pending')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                Mark Pending
              </button>

              <button
                type="button"
                onClick={() => onDelete(artist)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 hover:bg-red-500/20 text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Artist
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
