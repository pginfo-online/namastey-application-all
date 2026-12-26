import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Compass,
  Images,
  MapPin,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import type { WelcomeCategory } from '../data/namasteyData';
import { WORK_GALLERY_ITEMS } from '../data/workGalleryData';
import type { PageRoute } from '../routes';
import type { LiveArtistItem } from '../services/api';
import { ResilientImage } from './ResilientImage';

interface HomeExploreHubProps {
  hosts: LiveArtistItem[];
  categories: WelcomeCategory[];
  liveCountsByCat: Record<string, number>;
  onNavigate: (route: PageRoute) => void;
  onSelectHost: (host: LiveArtistItem) => void;
  onSelectCategory: (category: WelcomeCategory) => void;
}

export const HomeExploreHub: React.FC<HomeExploreHubProps> = ({
  hosts,
  categories,
  liveCountsByCat,
  onNavigate,
  onSelectHost,
  onSelectCategory,
}) => {
  const featuredHosts = hosts.slice(0, 6);
  const featuredCategories = categories.slice(0, 6);
  const featuredGallery = WORK_GALLERY_ITEMS.slice(0, 6);

  return (
    <div className="bg-[#11100F] text-[#F2E9D8]">
      {/* 1. TOP HOSTS PREVIEW */}
      <section id="top-hosts" className="relative border-t border-[#C9B99A]/15 py-16 sm:py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-[540px] h-[220px] rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, #C65D32 0%, transparent 70%)' }}
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2 inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Verified Talent
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#F2E9D8]">
                Top Hosts
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/top-hosts')}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#181614] border border-[#C9B99A]/25 hover:border-[#C65D32] font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2E9D8] hover:text-[#C65D32] transition-colors cursor-pointer"
            >
              <span>View All ({hosts.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {featuredHosts.map((host, idx) => (
              <motion.button
                key={host.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                whileHover={{ y: -5 }}
                onClick={() => onSelectHost(host)}
                className="group text-left rounded-sm bg-[#161412] border border-[#C9B99A]/15 hover:border-[#C65D32]/65 p-3 sm:p-3.5 transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative aspect-square rounded-sm overflow-hidden bg-[#1E1C19] mb-3">
                  <ResilientImage
                    src={host.avatar}
                    alt={host.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-[#11100F]/85 backdrop-blur-sm border border-[#C9B99A]/20 font-mono text-[10px] text-[#F2E9D8]">
                    <Star className="w-2.5 h-2.5 text-[#C65D32] fill-[#C65D32]" />
                    {host.rating.toFixed(1)}
                  </span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-medium text-[#F2E9D8] group-hover:text-[#C65D32] transition-colors truncate">
                  {host.name}
                </h3>
                <p className="text-[11px] text-[#C9B99A]/85 truncate mt-0.5">{host.specialty}</p>
                <p className="font-mono text-[10px] text-[#F2E9D8]/50 truncate mt-1">
                  {host.city} • {host.priceLabel}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. EXPLORE CATEGORIES PREVIEW */}
      <section className="relative border-t border-[#C9B99A]/15 py-16 sm:py-20 overflow-hidden">
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2 inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                {categories.length} Live Categories
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#F2E9D8]">
                Explore Categories
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/categories')}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#181614] border border-[#C9B99A]/25 hover:border-[#C65D32] font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2E9D8] hover:text-[#C65D32] transition-colors cursor-pointer"
            >
              <span>View All ({categories.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {featuredCategories.map((cat, idx) => {
              const count = (cat.artists?.length || 0) + (liveCountsByCat[cat.id] || 0);
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  whileHover={{ y: -4 }}
                  onClick={() => onSelectCategory(cat)}
                  className="group text-left rounded-sm bg-[#161412] border border-[#C9B99A]/15 hover:border-[#C65D32]/65 overflow-hidden transition-colors cursor-pointer"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#1E1C19]">
                    <ResilientImage
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11100F]/85 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-sm bg-[#11100F]/85 border border-[#C9B99A]/25 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2E9D8]">
                      {count} Available
                    </span>
                    <span className="absolute top-3 right-3 w-8 h-8 rounded-sm bg-[#11100F]/80 border border-[#C9B99A]/25 flex items-center justify-center group-hover:bg-[#C65D32] group-hover:border-[#C65D32] transition-colors">
                      <ArrowUpRight className="w-4 h-4 text-[#F2E9D8]" />
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-xl sm:text-2xl font-medium text-[#F2E9D8] group-hover:text-[#C65D32] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-[#F2E9D8]/60 mt-1">{cat.subtitle}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. WORK GALLERY PREVIEW */}
      <section className="relative border-t border-[#C9B99A]/15 py-16 sm:py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 w-[540px] h-[220px] rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, #C65D32 0%, transparent 70%)' }}
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2 inline-flex items-center gap-1.5">
                <Images className="w-3.5 h-3.5" />
                Recent Productions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#F2E9D8]">
                Work Gallery
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/work-gallery')}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#181614] border border-[#C9B99A]/25 hover:border-[#C65D32] font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2E9D8] hover:text-[#C65D32] transition-colors cursor-pointer"
            >
              <span>View All ({WORK_GALLERY_ITEMS.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {featuredGallery.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                onClick={() => onNavigate('/work-gallery')}
                className="group text-left rounded-sm bg-[#161412] border border-[#C9B99A]/15 hover:border-[#C65D32]/65 overflow-hidden transition-colors cursor-pointer"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#1E1C19]">
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11100F]/80 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-[#11100F]/80 backdrop-blur-sm border border-[#C9B99A]/25 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2E9D8]">
                    {item.category}
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-medium text-[#F2E9D8] group-hover:text-[#C65D32] transition-colors truncate">
                      {item.title}
                    </h3>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2E9D8]/55 mt-0.5 truncate">
                      {item.category}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#C9B99A]/75 shrink-0">
                    <MapPin className="w-3 h-3 text-[#C65D32]" />
                    {item.location}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE BOOK A WELCOME & UPCOMING CTA CARDS */}
      <section className="border-t border-[#C9B99A]/15 py-14 sm:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            onClick={() => onNavigate('/book-welcome')}
            className="group text-left p-6 sm:p-8 rounded-sm bg-gradient-to-br from-[#1C1714] to-[#141210] border border-[#C65D32]/35 hover:border-[#C65D32] transition-colors cursor-pointer flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32] mb-1.5 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Signature Concierge
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#F2E9D8]">
                Book a Welcome
              </h3>
              <p className="text-xs sm:text-sm text-[#F2E9D8]/65 mt-1.5">
                Airport VIP arrivals, wedding baraats &amp; luxury hotel welcomes.
              </p>
            </div>
            <span className="w-11 h-11 rounded-full bg-[#C65D32] text-[#F2E9D8] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <ArrowUpRight className="w-5 h-5" />
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            onClick={() => onNavigate('/upcoming')}
            className="group text-left p-6 sm:p-8 rounded-sm bg-[#161412] border border-[#C9B99A]/20 hover:border-[#C65D32] transition-colors cursor-pointer flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9B99A] mb-1.5 inline-flex items-center gap-1.5">
                <CalendarCheck className="w-3.5 h-3.5 text-[#C65D32]" />
                Live Calendar
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#F2E9D8]">
                Upcoming Welcomes
              </h3>
              <p className="text-xs sm:text-sm text-[#F2E9D8]/65 mt-1.5">
                Explore curated welcome showcases &amp; reserve instant slots.
              </p>
            </div>
            <span className="w-11 h-11 rounded-full border border-[#C9B99A]/30 group-hover:bg-[#C65D32] group-hover:border-[#C65D32] text-[#F2E9D8] flex items-center justify-center shrink-0 transition-colors">
              <ArrowUpRight className="w-5 h-5" />
            </span>
          </motion.button>
        </div>
      </section>
    </div>
  );
};
