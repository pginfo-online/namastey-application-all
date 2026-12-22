import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Images,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  WORK_GALLERY_FILTERS,
  WORK_GALLERY_ITEMS,
  type WorkGalleryCategory,
  type WorkGalleryItem,
} from '../data/workGalleryData';
import { ResilientImage } from './ResilientImage';

interface WorkGallerySectionProps {
  onBookSimilar: (item: WorkGalleryItem) => void;
}

export const WorkGallerySection: React.FC<WorkGallerySectionProps> = ({ onBookSimilar }) => {
  const [activeFilter, setActiveFilter] = useState<WorkGalleryCategory>('All');
  const [selectedItem, setSelectedItem] = useState<WorkGalleryItem | null>(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'All') return WORK_GALLERY_ITEMS;
    return WORK_GALLERY_ITEMS.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const selectedIndex = selectedItem
    ? filteredItems.findIndex((i) => i.id === selectedItem.id)
    : -1;

  const handleStep = (dir: -1 | 1) => {
    if (selectedIndex < 0 || filteredItems.length === 0) return;
    const nextIndex = (selectedIndex + dir + filteredItems.length) % filteredItems.length;
    setSelectedItem(filteredItems[nextIndex]);
  };

  return (
    <section
      id="work-gallery"
      className="relative bg-[#11100F] border-t border-[#C9B99A]/15 py-20 overflow-hidden"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2 inline-flex items-center gap-1.5">
            <Images className="w-3.5 h-3.5" />
            Portfolio Showcase
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#F2E9D8]">
            Work Gallery
          </h2>
          <p className="text-sm text-[#F2E9D8]/65 mt-3">
            Explore our recent amazing work done for amazing clients
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#C9B99A]/15">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.18em] text-[#C9B99A] mr-2">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filter
            </span>
            {WORK_GALLERY_FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`relative px-3.5 py-2 rounded-sm text-[11px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#11100F] font-semibold'
                      : 'text-[#F2E9D8]/70 hover:text-[#F2E9D8] bg-[#181614] border border-[#C9B99A]/15'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="work-gallery-filter-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-sm bg-[#F2E9D8]"
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2E9D8]/50">
            Showing {filteredItems.length} Projects
          </span>
        </div>

        {/* 3-Column Work Gallery Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25) }}
                whileHover={{ y: -4 }}
                onClick={() => setSelectedItem(item)}
                className="group cursor-pointer rounded-sm bg-[#161412] border border-[#C9B99A]/15 hover:border-[#C65D32]/60 overflow-hidden shadow-lg transition-colors"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#1E1C19]">
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11100F]/80 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-[#11100F]/80 backdrop-blur-sm border border-[#C9B99A]/25 font-mono text-[10px] uppercase tracking-[0.15em] text-[#F2E9D8]">
                    {item.category}
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-medium text-[#F2E9D8] group-hover:text-[#C65D32] transition-colors truncate">
                      {item.title}
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2E9D8]/55 mt-0.5 truncate">
                      {item.category}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[#C9B99A]/70 shrink-0">
                    {item.location}
                  </span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Preview Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl bg-[#161412] border border-[#C9B99A]/25 rounded-sm overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close gallery preview"
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/70 border border-white/15 text-white flex items-center justify-center hover:bg-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative aspect-[16/9] bg-black">
                <ResilientImage
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  className="w-full h-full object-cover"
                />
                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStep(-1)}
                      aria-label="Previous project"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/15 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep(1)}
                      aria-label="Next project"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/15 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.18em] text-[#C65D32] mb-1">
                    <span>{selectedItem.category}</span>
                    <span className="text-[#F2E9D8]/30">•</span>
                    <span className="inline-flex items-center gap-1 text-[#C9B99A]">
                      <MapPin className="w-3 h-3" />
                      {selectedItem.location}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-medium text-[#F2E9D8]">
                    {selectedItem.title}
                  </h3>
                  <p className="text-sm text-[#F2E9D8]/70 mt-1">{selectedItem.highlight}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const item = selectedItem;
                    setSelectedItem(null);
                    onBookSimilar(item);
                  }}
                  className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] font-mono text-xs uppercase tracking-[0.16em] cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Book Similar Event
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

