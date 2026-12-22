import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { TOUR_IMAGES, TOUR_SHOWS } from '../data/tourData';
import { ResilientImage } from './ResilientImage';

interface TourDatesTimelineProps {
  selectedShowId: string;
  onSelectShowAndBook: (showId: string) => void;
}

const SHOW_PHOTO_MAP: Record<
  string,
  { src: string; alt: string; caption: string }
> = {
  'london-rah': {
    src: TOUR_IMAGES.heroStage,
    alt: 'Grand piano center stage inside Royal Albert Hall',
    caption: 'Royal Albert Hall · London Acoustic Residency',
  },
  'paris-pleyel': {
    src: TOUR_IMAGES.concertCloseup,
    alt: 'Sora Vale performing prepared piano and analog synthesizer in Paris',
    caption: 'Salle Pleyel · Paris Chamber Premiere',
  },
  'berlin-tempodrom': {
    src: TOUR_IMAGES.concertBeams,
    alt: 'Architectural tungsten towers illuminating Tempodrom Berlin',
    caption: 'Tempodrom · Berlin Circular Light Array',
  },
  'nyc-paramount': {
    src: TOUR_IMAGES.concertCrowd,
    alt: 'Full hall audience gathered inside Brooklyn Paramount',
    caption: 'Brooklyn Paramount · New York Opening Night',
  },
  'chicago-saltshed': {
    src: TOUR_IMAGES.artistPortrait,
    alt: 'Sora Vale in rehearsal with analog brass and tape racks',
    caption: 'The Salt Shed · Chicago Timber Hall',
  },
  'la-disney': {
    src: TOUR_IMAGES.venueHall,
    alt: 'Historic tiered concert hall in warm evening light',
    caption: 'Walt Disney Concert Hall · Closing Night',
  },
};

export const TourDatesTimeline: React.FC<TourDatesTimelineProps> = ({
  selectedShowId,
  onSelectShowAndBook,
}) => {
  const [hoveredShowId, setHoveredShowId] = useState<string | null>(null);

  const previewShowId = hoveredShowId || selectedShowId || TOUR_SHOWS[0].id;
  const previewShow =
    TOUR_SHOWS.find((s) => s.id === previewShowId) || TOUR_SHOWS[0];
  const previewMedia =
    SHOW_PHOTO_MAP[previewShow.id] || SHOW_PHOTO_MAP['london-rah'];

  return (
    <section
      id="tour-dates"
      className="relative overflow-hidden bg-[#11100F] text-[#F2E9D8] py-24 lg:py-32 border-t border-[#C9B99A]/18"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        {/* Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#C9B99A]/20"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#C65D32] mb-3">
              2026 Itinerary · Europe &amp; North America
            </p>
            <h2
              className="font-display font-medium tracking-[-0.02em] text-[#F2E9D8] leading-[1.0]"
              style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4.2rem)', textWrap: 'balance' }}
            >
              Six Historic Halls
            </h2>
          </div>

          <p className="text-sm text-[#C9B99A]/85 max-w-sm leading-relaxed">
            Hover any engagement to preview the stage atmosphere, or select Book Seats to
            enter the digital box office.
          </p>
        </motion.div>

        {/* Asymmetric Editorial Layout: Left Itinerary List (8 cols) + Right Hover-Revealed Photography Frame (4 cols) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-8 divide-y divide-[#C9B99A]/18 border-b border-[#C9B99A]/18">
            {TOUR_SHOWS.map((show, idx) => {
              const isSelected = show.id === selectedShowId;
              const isHovered = show.id === hoveredShowId;
              const lowestPrice = Math.min(...show.tiers.map((t) => t.price));

              const statusTone =
                show.availabilityLabel === 'Final Release'
                  ? 'text-[#A7472D]'
                  : show.availabilityLabel === 'Limited Seating'
                    ? 'text-[#C65D32]'
                    : 'text-[#C9B99A]';

              return (
                <motion.article
                  key={show.id}
                  onMouseEnter={() => setHoveredShowId(show.id)}
                  onMouseLeave={() => setHoveredShowId(null)}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`group py-7 sm:py-8 transition-colors duration-200 ${
                    isHovered || isSelected ? 'bg-[#171513]/70' : ''
                  }`}
                >
                  <div className="px-2 sm:px-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                    {/* Index & Date */}
                    <div className="sm:col-span-3">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9B99A]/60 tabular-nums mb-1">
                        No. {String(idx + 1).padStart(2, '0')} · {show.dayOfWeek}
                      </span>
                      <p className="font-mono text-sm text-[#F2E9D8] tabular-nums">
                        {show.dateDisplay}
                      </p>
                      <p className="font-mono text-[11px] text-[#C9B99A]/65 mt-0.5 tabular-nums">
                        Doors {show.doorsTime} · {show.showTime}
                      </p>
                    </div>

                    {/* Large Editorial City & Country + Venue */}
                    <div className="sm:col-span-5 min-w-0">
                      <h3
                        className={`font-display text-3xl sm:text-4xl lg:text-[42px] font-medium tracking-tight leading-none transition-all duration-300 ${
                          isHovered
                            ? 'translate-x-2 text-[#C65D32]'
                            : isSelected
                              ? 'text-[#F2E9D8]'
                              : 'text-[#F2E9D8]/90'
                        }`}
                      >
                        {show.city}
                      </h3>
                      <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#C9B99A]/85 truncate">
                        {show.venue} — {show.country}
                      </p>
                    </div>

                    {/* Availability & Action */}
                    <div className="sm:col-span-4 flex sm:flex-col items-center sm:items-end justify-between gap-3">
                      <div className="sm:text-right">
                        <p
                          className={`font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                            isHovered ? 'text-[#C65D32] font-semibold' : statusTone
                          }`}
                        >
                          {show.availabilityLabel}
                        </p>
                        <p className="font-mono text-xs text-[#F2E9D8]/80 tabular-nums mt-0.5">
                          From ${lowestPrice}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectShowAndBook(show.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] border transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C65D32] ${
                          isSelected
                            ? 'bg-[#C65D32] text-[#F2E9D8] border-[#C65D32]'
                            : 'bg-transparent text-[#F2E9D8] border-[#C9B99A]/35 hover:bg-[#C65D32] hover:border-[#C65D32]'
                        }`}
                      >
                        <span>{isSelected ? 'Selected' : 'Book Seats'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Sticky Hover-Revealed Concert Photography Frame (4 cols) */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="border border-[#C9B99A]/25 bg-[#161412] p-4">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#11100F]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewShow.id}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full"
                  >
                    <ResilientImage
                      src={previewMedia.src}
                      alt={previewMedia.alt}
                      fallbackTitle={previewShow.city}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11100F]/85 via-transparent to-transparent"
                />

                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32]">
                    {previewShow.dateDisplay}
                  </p>
                  <p className="font-display italic text-2xl text-[#F2E9D8] mt-0.5">
                    {previewShow.city}, {previewShow.country}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between gap-3 text-[11px] font-mono text-[#C9B99A]/80">
                <span className="truncate">{previewMedia.caption}</span>
                <span className="text-[#C65D32] shrink-0 uppercase">
                  {previewShow.availabilityLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
