import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Globe,
  Heart,
  MapPin,
  Sparkles,
  Star,
  Ticket,
} from 'lucide-react';
import type { PageRoute } from '../routes';
import type { LiveArtistItem } from '../services/api';
import { ResilientImage } from './ResilientImage';

const QUICK_FUNCTIONS = [
  'Wedding / Sangeet',
  'Birthday Party',
  'Engagement / Reception',
  'Corporate Event',
  'Concert / Gala',
  'Private / House Party',
  'College Fest',
];

interface ArtistDetailPageProps {
  artist: LiveArtistItem | null;
  relatedArtists: LiveArtistItem[];
  isWishlisted?: boolean;
  onToggleWishlist?: (artist: LiveArtistItem) => void;
  onNavigate: (route: PageRoute) => void;
  onSelectArtist: (artist: LiveArtistItem) => void;
  onBookShow: (artist: LiveArtistItem, initialEventType?: string) => void;
  onAttendShow: (artist: LiveArtistItem) => void;
  onBookWelcome: (note: string) => void;
}

export const ArtistDetailPage: React.FC<ArtistDetailPageProps> = ({
  artist,
  relatedArtists,
  isWishlisted = false,
  onToggleWishlist,
  onNavigate,
  onSelectArtist,
  onBookShow,
  onAttendShow,
  onBookWelcome,
}) => {
  if (!artist) {
    return (
      <section className="min-h-[70vh] bg-[#11100F] text-[#F2E9D8] pt-32 pb-20 px-6 flex flex-col items-center justify-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#C65D32] mb-2">
          Artist Profile
        </p>
        <h1 className="font-display text-4xl font-medium mb-3">Artist Not Found</h1>
        <p className="text-sm text-[#F2E9D8]/65 max-w-md mb-6">
          This artist profile may have been removed or is currently unavailable.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/top-hosts')}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-mono uppercase tracking-[0.18em] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse All Top Hosts
        </button>
      </section>
    );
  }

  const bioText =
    artist.bio?.trim() ||
    `${artist.name} is a verified ${artist.category || 'live'} performer based in ${
      artist.city || 'India'
    }, specializing in ${artist.specialty || 'curated live welcomes & stage shows'}.`;

  const specialties =
    artist.specialties && artist.specialties.length > 0
      ? artist.specialties
      : ['VIP Guest Welcomes', 'Live Stage Shows', 'Wedding & Corporate Events'];

  const languages =
    artist.languages && artist.languages.length > 0 ? artist.languages : ['English', 'Hindi'];

  const welcomesHosted = artist.welcomesHosted > 0 ? artist.welcomesHosted : 24;
  const experienceLabel = artist.experience || '4+ Years Experience';

  return (
    <div className="bg-[#11100F] text-[#F2E9D8]">
      {/* Hero Banner */}
      <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 overflow-hidden border-b border-[#C9B99A]/15">
        <div className="absolute inset-0 z-0 opacity-20">
          <ResilientImage
            src={artist.image || artist.avatar}
            alt={artist.name}
            className="w-full h-full object-cover blur-sm scale-105"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#11100F]/90 via-[#11100F]/80 to-[#11100F]"
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12">
          <button
            type="button"
            onClick={() => onNavigate('/top-hosts')}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9B99A] hover:text-[#F2E9D8] mb-8 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Top Hosts
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Portrait */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-4"
            >
              <div className="relative aspect-[4/4.3] rounded-sm overflow-hidden border border-[#C9B99A]/25 bg-[#181614] shadow-2xl">
                <ResilientImage
                  src={artist.image || artist.avatar}
                  alt={artist.name}
                  className="w-full h-full object-cover"
                />
                {artist.isLiveBackend && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-[#C65D32] text-[#F2E9D8] font-mono text-[10px] uppercase tracking-[0.16em]">
                    Verified Live Artist
                  </span>
                )}
              </div>
            </motion.div>

            {/* Primary Info & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-8 space-y-5"
            >
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em]">
                <span className="text-[#C65D32]">{artist.category || artist.role}</span>
                <span className="text-[#F2E9D8]/30">•</span>
                <span className="inline-flex items-center gap-1 text-[#C9B99A]">
                  <MapPin className="w-3.5 h-3.5 text-[#C65D32]" />
                  {artist.city}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F2E9D8] leading-[1.02]">
                {artist.name}
              </h1>

              <p className="text-base sm:text-lg text-[#C9B99A] font-medium">
                {artist.specialty}
              </p>

              {/* Key Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3.5 rounded-sm bg-[#161412] border border-[#C9B99A]/15">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9B99A]/70">
                    Rating
                  </p>
                  <p className="font-display text-2xl font-medium mt-1 inline-flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-[#C65D32] fill-[#C65D32]" />
                    {(artist.rating || 4.8).toFixed(1)}
                  </p>
                </div>
                <div className="p-3.5 rounded-sm bg-[#161412] border border-[#C9B99A]/15">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9B99A]/70">
                    Starting Price
                  </p>
                  <p className="font-display text-2xl font-medium mt-1 text-[#F2E9D8]">
                    {artist.price}
                  </p>
                </div>
                <div className="p-3.5 rounded-sm bg-[#161412] border border-[#C9B99A]/15">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9B99A]/70">
                    Experience
                  </p>
                  <p className="font-display text-xl sm:text-2xl font-medium mt-1 truncate">
                    {experienceLabel}
                  </p>
                </div>
                <div className="p-3.5 rounded-sm bg-[#161412] border border-[#C9B99A]/15">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9B99A]/70">
                    Welcomes
                  </p>
                  <p className="font-display text-2xl font-medium mt-1">{welcomesHosted}+</p>
                </div>
              </div>

              {/* 3 Booking Options: Attend Show, Arrange Show in Function, Welcome Booking */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onAttendShow(artist)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#1C1B20] hover:bg-[#26242B] border border-[#C9B99A]/30 text-[#F2E9D8] text-sm font-semibold cursor-pointer transition-all hover:scale-[1.02]"
                >
                  <Ticket className="w-4 h-4 text-[#C65D32]" />
                  <span>1. Attend Artist Show</span>
                </button>

                <button
                  type="button"
                  onClick={() => onBookShow(artist)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C65D32] hover:bg-[#A7472D] text-[#FFFFFF] text-sm font-semibold shadow-lg shadow-[#C65D32]/25 cursor-pointer transition-all hover:scale-[1.02]"
                >
                  <Calendar className="w-4 h-4" />
                  <span>2. Arrange in Function</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onBookWelcome(`Requested Artist: ${artist.name} (${artist.specialty})`)
                  }
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#181614] hover:bg-[#221E1B] border border-[#C9B99A]/30 text-[#F2E9D8] text-sm font-semibold cursor-pointer transition-all hover:scale-[1.02]"
                >
                  <Sparkles className="w-4 h-4 text-[#C65D32]" />
                  <span>3. Welcome Booking</span>
                </button>

                {onToggleWishlist && (
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(artist)}
                    aria-label={isWishlisted ? 'Remove from Wish List' : 'Save to Wish List'}
                    className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-full border text-sm font-semibold cursor-pointer transition-all hover:scale-[1.02] ${
                      isWishlisted
                        ? 'bg-[#C65D32]/20 border-[#C65D32] text-[#F2E9D8]'
                        : 'bg-[#181614] hover:bg-[#221E1B] border-[#C9B99A]/30 text-[#F2E9D8]/80'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isWishlisted ? 'fill-[#C65D32] text-[#C65D32]' : 'text-[#C9B99A]'
                      }`}
                    />
                    <span>{isWishlisted ? 'Saved' : 'Wish List'}</span>
                  </button>
                )}
              </div>

              {/* Quick Arrange in Function Chips */}
              <div className="pt-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A]/70 mb-2">
                  Quick-Tap to Arrange in Any Function
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_FUNCTIONS.map((fn) => (
                    <button
                      key={fn}
                      type="button"
                      onClick={() => onBookShow(artist, fn)}
                      className="px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.12em] border border-[#C9B99A]/20 bg-[#161412] hover:border-[#C65D32] hover:text-[#F2E9D8] text-[#C9B99A] transition-colors cursor-pointer"
                    >
                      {fn}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Detailed Profile Content */}
      <section className="py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* About */}
            <div className="p-6 sm:p-8 rounded-sm bg-[#161412] border border-[#C9B99A]/15">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C65D32] mb-2">
                Biography &amp; Style
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium mb-4">
                About {artist.name}
              </h2>
              <p className="text-sm sm:text-base text-[#F2E9D8]/80 leading-relaxed">{bioText}</p>
            </div>

            {/* Specialties */}
            <div className="p-6 sm:p-8 rounded-sm bg-[#161412] border border-[#C9B99A]/15">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C65D32] mb-2">
                Performance Highlights
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium mb-4">
                Specialties &amp; Event Formats
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {specialties.map((sp) => (
                  <div
                    key={sp}
                    className="flex items-center gap-2.5 p-3.5 rounded-sm bg-[#11100F] border border-[#C9B99A]/15 text-sm text-[#F2E9D8]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#C65D32] shrink-0" />
                    <span>{sp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Details */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-sm bg-[#161412] border border-[#C9B99A]/15 space-y-4">
              <h3 className="font-display text-2xl font-medium">Quick Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-[#C9B99A]/10">
                  <span className="text-[#C9B99A]/75 inline-flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#C65D32]" />
                    Category
                  </span>
                  <span className="font-medium capitalize">{artist.category || artist.role}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#C9B99A]/10">
                  <span className="text-[#C9B99A]/75 inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#C65D32]" />
                    Base City
                  </span>
                  <span className="font-medium">{artist.city}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#C9B99A]/10">
                  <span className="text-[#C9B99A]/75 inline-flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#C65D32]" />
                    Languages
                  </span>
                  <span className="font-medium">{languages.join(', ')}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[#C9B99A]/75 inline-flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-[#C65D32]" />
                    Availability
                  </span>
                  <span className="text-emerald-400 font-mono text-xs uppercase">Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Artists */}
      {relatedArtists.length > 0 && (
        <section className="border-t border-[#C9B99A]/15 py-16">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12">
            <h2 className="font-display text-3xl font-medium mb-8">More Verified Performers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedArtists.slice(0, 4).map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectArtist(rel)}
                  className="group text-left p-4 rounded-sm bg-[#161412] border border-[#C9B99A]/15 hover:border-[#C65D32]/65 transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] rounded-sm overflow-hidden bg-[#1E1C19] mb-3">
                    <ResilientImage
                      src={rel.avatar || rel.image}
                      alt={rel.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-medium truncate group-hover:text-[#C65D32] transition-colors">
                      {rel.name}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-[#C9B99A] shrink-0" />
                  </div>
                  <p className="text-xs text-[#C9B99A]/80 truncate">{rel.specialty}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

