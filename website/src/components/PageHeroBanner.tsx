import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Sparkles } from 'lucide-react';
import type { PageRoute } from '../routes';

interface PageHeroBannerProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  backgroundImage: string;
  stats?: { label: string; value: string }[];
  primaryCta?: { label: string; onClick: () => void };
  onBackHome: (route: PageRoute) => void;
}

export const PageHeroBanner: React.FC<PageHeroBannerProps> = ({
  eyebrow,
  title,
  subtitle,
  backgroundImage,
  stats = [],
  primaryCta,
  onBackHome,
}) => {
  return (
    <section className="relative bg-[#11100F] text-[#F2E9D8] pt-28 pb-16 sm:pt-32 sm:pb-20 overflow-hidden border-b border-[#C9B99A]/15">
      {/* Background Image with Parallax-feel Fade */}
      <motion.div
        initial={{ scale: 1.06, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.28 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 z-0"
      >
        <img src={backgroundImage} alt={title} className="w-full h-full object-cover" />
      </motion.div>

      {/* Dark Vignettes & Warm Terracotta Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#11100F]/90 via-[#11100F]/70 to-[#11100F]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-[520px] h-[260px] rounded-full opacity-25 blur-3xl z-[1]"
        style={{ background: 'radial-gradient(circle, #C65D32 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-6 lg:px-12">
        <motion.button
          type="button"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          onClick={() => onBackHome('/')}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9B99A] hover:text-[#F2E9D8] mb-6 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </motion.button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-3"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {eyebrow}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F2E9D8] leading-[1.02]"
            >
              {title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="text-sm sm:text-base text-[#F2E9D8]/70 mt-4 max-w-2xl leading-relaxed"
            >
              {subtitle}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="flex flex-wrap items-center gap-4"
          >
            {stats.map((st) => (
              <div
                key={st.label}
                className="px-4 py-3 rounded-sm bg-[#161412]/85 backdrop-blur-sm border border-[#C9B99A]/20"
              >
                <p className="font-display text-2xl font-medium text-[#F2E9D8]">{st.value}</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9B99A]/70">
                  {st.label}
                </p>
              </div>
            ))}

            {primaryCta && (
              <button
                type="button"
                onClick={primaryCta.onClick}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-sm bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] font-mono text-xs uppercase tracking-[0.18em] cursor-pointer transition-colors"
              >
                <span>{primaryCta.label}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

