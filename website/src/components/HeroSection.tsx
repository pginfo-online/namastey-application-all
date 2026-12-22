import React from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { ConcertStage3D } from './ConcertStage3D';
import { MagneticButton } from './MotionPrimitives';

interface HeroSectionProps {
  onBookWelcome: (prefill?: string) => void;
  onExploreCategories: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBookWelcome,
  onExploreCategories,
}) => {
  return (
    <section
      id="top"
      className="relative bg-[#11100F] text-[#F2E9D8] overflow-hidden min-h-[100svh] flex flex-col justify-between pt-20 sm:pt-24"
    >
      {/* Interactive Full-Screen 3D Stage */}
      <div className="absolute inset-0 z-0">
        <ConcertStage3D mode="hero" activeCity="Mumbai" />
      </div>

      {/* Subtle Editorial Vignettes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#11100F]/85 via-[#11100F]/35 to-[#11100F]/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#11100F] via-transparent to-[#11100F]/70"
      />

      <div className="relative z-10 max-w-[1380px] w-full mx-auto px-6 lg:px-12 pt-6 pb-8 lg:py-10 flex-1 flex flex-col justify-between gap-10 pointer-events-none">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end my-auto">
          {/* LEFT: Namastey Display Title & Book a Welcome CTA */}
          <div className="lg:col-span-7 xl:col-span-7 pointer-events-auto">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[11px] uppercase tracking-[0.34em] text-[#C9B99A] mb-5"
            >
              Book a Welcome • Verified Live Artists
            </motion.p>

            <div className="overflow-hidden mb-2">
              <motion.h1
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-medium tracking-[-0.02em] text-[#F2E9D8] leading-[0.88] uppercase"
                style={{ fontSize: 'clamp(3.6rem, 8.8vw, 8rem)' }}
              >
                Namastey
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="font-display italic text-2xl sm:text-3xl lg:text-4xl text-[#C9B99A] mt-3 max-w-2xl"
            >
              Welcome like never before — VIP arrivals, weddings &amp; live performers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <MagneticButton
                type="button"
                onClick={() => onBookWelcome()}
                className="px-7 py-3.5 bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] text-xs font-semibold uppercase tracking-[0.22em] border border-[#C65D32] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Book a Welcome</span>
                <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>

              <button
                type="button"
                onClick={onExploreCategories}
                className="px-6 py-3.5 bg-[#1B1917]/80 hover:bg-[#1B1917] text-[#F2E9D8] text-xs font-semibold uppercase tracking-[0.22em] border border-[#C9B99A]/30 transition-colors cursor-pointer"
              >
                Explore 12 Categories
              </button>
            </motion.div>
          </div>
        </div>

        {/* Bottom Scroll Hint */}
        <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.22em] text-[#C9B99A]/70 pointer-events-auto">
          <span>Scroll to explore Top Hosts &amp; Live Categories</span>
          <a
            href="#top-hosts"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('top-hosts')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 hover:text-[#F2E9D8] transition-colors"
          >
            <span>Explore</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
