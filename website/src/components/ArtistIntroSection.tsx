import React from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight } from 'lucide-react';
import { TOUR_IMAGES } from '../data/tourData';
import { ResilientImage } from './ResilientImage';

interface ArtistIntroSectionProps {
  onExploreDates: () => void;
}

export const ArtistIntroSection: React.FC<ArtistIntroSectionProps> = ({
  onExploreDates,
}) => {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#F2E9D8] text-[#11100F] py-24 lg:py-32 border-t border-[#11100F]/10"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          {/* Left: Asymmetric Oversized Editorial Statement & Artist Identity (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-8"
          >
            <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.28em] text-[#11100F]/60">
              <span>Editorial Monograph</span>
              <span aria-hidden="true" className="text-[#C65D32]">
                /
              </span>
              <span>Berlin &amp; London</span>
            </div>

            <h2
              className="font-display font-medium tracking-[-0.02em] text-[#11100F] leading-[0.98]"
              style={{ fontSize: 'clamp(2.75rem, 5.2vw, 4.85rem)', textWrap: 'balance' }}
            >
              Sculpting Silence,{' '}
              <span className="italic text-[#A7472D]">Timber &amp; Resonance</span>
            </h2>

            <div className="w-20 h-[1px] bg-[#C65D32]" aria-hidden="true" />

            <p className="text-base sm:text-lg text-[#11100F]/80 leading-relaxed max-w-2xl">
              Trained as a concert pianist before designing custom electro-acoustic tape
              instruments in Berlin, Sora Vale composes for reverberant historic halls as
              if the architecture itself were part of the ensemble. Every evening on{' '}
              <span className="italic font-display text-xl text-[#11100F]">
                Nocturne Across Bridges
              </span>{' '}
              balances prepared grand piano, thirty-four strings, and warm analog brass
              inside rooms chosen for natural decay.
            </p>

            {/* Hairline Editorial Specifications */}
            <div className="pt-7 border-t border-[#11100F]/15 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A7472D] mb-1.5">
                  Instrumentation
                </p>
                <p className="text-sm font-semibold text-[#11100F]">
                  Prepared Grand · Modular Tape
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A7472D] mb-1.5">
                  Chamber Scale
                </p>
                <p className="text-sm font-semibold text-[#11100F] tabular-nums">
                  34 Live Acoustic Players
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A7472D] mb-1.5">
                  Performance Arc
                </p>
                <p className="text-sm font-semibold text-[#11100F]">
                  Two Continuous Acts · 120m
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onExploreDates}
                className="inline-flex items-center gap-3 px-7 py-4 bg-[#11100F] text-[#F2E9D8] text-[11px] font-semibold uppercase tracking-[0.22em] hover:bg-[#C65D32] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11100F]"
              >
                <span>Explore Tour Itinerary</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Right: Editorial Portrait with Fine Champagne Frame & Subtle Zoom (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative">
              <div className="group relative aspect-[3/4] overflow-hidden bg-[#11100F] border border-[#11100F]/15">
                <ResilientImage
                  src={TOUR_IMAGES.artistPortrait}
                  alt="Sora Vale standing beside analog synthesizers and brass instruments in rehearsal"
                  fallbackTitle="Sora Vale — Studio Rehearsal"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#11100F]/75 via-transparent to-transparent"
                />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 text-[11px] font-mono uppercase tracking-[0.18em] text-[#F2E9D8]/90">
                  <span>Scoring Studio · Berlin</span>
                  <span className="text-[#C65D32]">Autumn 2026</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-[#11100F]/55">
                <span>Plate 01 — Artist Portrait</span>
                <span>Edition 2026</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
