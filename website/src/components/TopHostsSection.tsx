import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Star, Sparkles } from 'lucide-react';
import type { LiveArtistItem } from '../services/api';

interface TopHostsSectionProps {
  hosts: LiveArtistItem[];
  onSelectHost: (host: LiveArtistItem) => void;
}

export const TopHostsSection: React.FC<TopHostsSectionProps> = ({ hosts, onSelectHost }) => {
  return (
    <section id="top-hosts" className="bg-[#11100F] border-t border-[#C9B99A]/15 py-20">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2">
              Verified Talent &amp; Live Sync
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#F2E9D8]">
              Top Hosts &amp; Artists
            </h2>
          </div>
          <p className="text-sm text-[#F2E9D8]/65 max-w-md">
            Live profiles published from the Namastey Artist Studio appear here automatically alongside curated hosts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {hosts.map((host, idx) => (
            <motion.button
              key={host.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3) }}
              onClick={() => onSelectHost(host)}
              className="group text-left bg-[#1B1917] border border-[#C9B99A]/20 hover:border-[#C65D32] p-4 transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="relative mb-4 overflow-hidden aspect-square bg-[#11100F] border border-[#C9B99A]/15">
                <img
                  src={host.avatar}
                  alt={host.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {host.isLiveBackend && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 bg-[#11100F]/90 border border-[#C65D32] text-[#F2E9D8] font-mono text-[10px] uppercase tracking-wider">
                    <Sparkles className="w-2.5 h-2.5 text-[#C65D32]" />
                    Live
                  </span>
                )}
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 bg-[#11100F]/85 text-[#F2E9D8] font-mono text-[11px]">
                  <Star className="w-3 h-3 text-[#C65D32] fill-[#C65D32]" />
                  {host.rating.toFixed(1)}
                </span>
              </div>

              <h3 className="font-display text-2xl font-medium text-[#F2E9D8] truncate">
                {host.name}
              </h3>
              <p className="text-xs text-[#C65D32] font-medium truncate mt-0.5">
                {host.role}
              </p>

              <div className="mt-auto pt-4 flex items-center justify-between text-[11px] font-mono text-[#C9B99A]/80 border-t border-[#C9B99A]/10">
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {host.city}
                </span>
                <span className="text-[#F2E9D8] shrink-0">{host.priceLabel}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

