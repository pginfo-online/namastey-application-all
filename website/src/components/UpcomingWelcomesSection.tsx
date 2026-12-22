import React from 'react';
import { motion } from 'motion/react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { UPCOMING_WELCOMES, type UpcomingWelcome } from '../data/namasteyData';

interface UpcomingWelcomesSectionProps {
  onSelectWelcome: (welcome: UpcomingWelcome) => void;
}

export const UpcomingWelcomesSection: React.FC<UpcomingWelcomesSectionProps> = ({
  onSelectWelcome,
}) => {
  return (
    <section id="upcoming" className="bg-[#11100F] border-t border-[#C9B99A]/15 py-20">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2">
              Curated Experiences
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#F2E9D8]">
              Upcoming Welcomes
            </h2>
          </div>
          <p className="text-sm text-[#F2E9D8]/65 max-w-md">
            Ready-to-book signature welcomes combining traditional hospitality and live entertainment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {UPCOMING_WELCOMES.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="bg-[#1B1917] border border-[#C9B99A]/20 hover:border-[#C65D32] transition-colors flex flex-col"
            >
              <div className="relative h-56 overflow-hidden border-b border-[#C9B99A]/15">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#11100F]/90 border border-[#C9B99A]/25 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9B99A]">
                  {item.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-display text-2xl font-medium text-[#F2E9D8]">
                  {item.title}
                </h3>
                <div className="flex items-center justify-between text-xs font-mono text-[#C9B99A]/80 mt-2">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C65D32]" />
                    {item.location}
                  </span>
                  <span>{item.timeLabel}</span>
                </div>

                <p className="text-sm text-[#F2E9D8]/70 mt-3 line-clamp-2">
                  {item.description}
                </p>

                <div className="mt-auto pt-5 flex items-center justify-between border-t border-[#C9B99A]/10">
                  <span className="font-mono text-base font-semibold text-[#F2E9D8]">
                    {item.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectWelcome(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                  >
                    <span>View Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

