import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { WelcomeCategory } from '../data/namasteyData';

interface CategoriesSectionProps {
  categories: WelcomeCategory[];
  liveCountsByCat: Record<string, number>;
  onSelectCategory: (category: WelcomeCategory) => void;
}

const CATEGORY_GROUPS = [
  { id: 'all', label: 'All 12 Acts', ids: null },
  { id: 'music', label: 'Music & DJs', ids: ['singer', 'music-band', 'dj', 'musician', 'devotional'] },
  { id: 'stage', label: 'Hosts & Stars', ids: ['emcee', 'celebrity', 'speaker', 'comedian'] },
  { id: 'specialty', label: 'Dance & Variety', ids: ['dancer', 'variety-artist', 'magician'] },
] as const;

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  categories,
  liveCountsByCat,
  onSelectCategory,
}) => {
  const [activeGroup, setActiveGroup] = useState<string>('all');

  const visibleCategories = useMemo(() => {
    const group = CATEGORY_GROUPS.find((g) => g.id === activeGroup);
    if (!group || !group.ids) return categories;
    return categories.filter((c) => (group.ids as readonly string[]).includes(c.id));
  }, [categories, activeGroup]);

  return (
    <section
      id="categories"
      className="relative bg-[#11100F] border-t border-[#C9B99A]/15 py-20 overflow-hidden"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[260px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #C65D32 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-6 lg:px-12">
        {/* Header + Animated Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2 inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              12 Live Categories
            </motion.p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#F2E9D8]">
              Explore Categories
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-[#1B1917] p-1.5 border border-[#C9B99A]/20">
            {CATEGORY_GROUPS.map((group) => {
              const active = activeGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveGroup(group.id)}
                  className={`relative px-4 py-2 text-[11px] font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                    active ? 'text-[#F2E9D8]' : 'text-[#C9B99A]/75 hover:text-[#F2E9D8]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="category-group-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-[#C65D32]"
                    />
                  )}
                  <span className="relative z-10">{group.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Editorial Bento Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {visibleCategories.map((cat, idx) => {
              const totalCount = cat.artists.length + (liveCountsByCat[cat.id] || 0);
              return (
                <motion.button
                  key={cat.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.42,
                    delay: Math.min(idx * 0.04, 0.32),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -7 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectCategory(cat)}
                  className="group relative text-left bg-[#1B1917] border border-[#C9B99A]/20 hover:border-[#C65D32] p-4 transition-colors duration-300 cursor-pointer overflow-hidden flex flex-col"
                >
                  {/* Hover Glow Aura */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background:
                        'radial-gradient(circle at 80% 0%, rgba(198,93,50,0.16), transparent 65%)',
                    }}
                  />

                  {/* Image Container with Portrait-Safe Crop & Sheen */}
                  <div className="relative h-44 overflow-hidden mb-4 bg-[#11100F] border border-[#C9B99A]/15">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11100F]/90 via-[#11100F]/20 to-transparent" />

                    {/* Diagonal Sheen Sweep on Hover */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-[-20deg]"
                    />

                    {/* Availability Badge */}
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#11100F]/85 backdrop-blur-sm border border-[#C9B99A]/20 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F2E9D8]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C65D32] animate-pulse" />
                      {totalCount} Available
                    </span>

                    {/* Action Arrow */}
                    <span className="absolute top-2.5 right-2.5 w-8 h-8 flex items-center justify-center bg-[#11100F]/85 border border-[#C9B99A]/25 text-[#F2E9D8] group-hover:bg-[#C65D32] group-hover:border-[#C65D32] group-hover:rotate-45 transition-all duration-300">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="font-display text-2xl sm:text-[26px] font-medium text-[#F2E9D8] group-hover:text-[#FFFFFF] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-[#C65D32] font-medium mt-0.5">{cat.subtitle}</p>

                  {/* Use-Case Micro Tags */}
                  <div className="flex flex-wrap gap-1.5 mt-3 mb-4">
                    {cat.welcomeUseCases.slice(0, 2).map((uc) => (
                      <span
                        key={uc}
                        className="px-2 py-0.5 bg-[#11100F] border border-[#C9B99A]/15 text-[10px] font-mono text-[#C9B99A]/85"
                      >
                        {uc}
                      </span>
                    ))}
                  </div>

                  {/* Bottom Interactive Line */}
                  <div className="mt-auto pt-3 border-t border-[#C9B99A]/10 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-[#C9B99A]/80 group-hover:text-[#F2E9D8] transition-colors">
                    <span>Book Show / Welcome</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#C65D32] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>

                  {/* Expanding Bottom Accent Bar */}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C65D32] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                  />
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
