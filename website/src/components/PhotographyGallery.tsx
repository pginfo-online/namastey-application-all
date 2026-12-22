import React from 'react';
import { motion } from 'motion/react';
import { TOUR_IMAGES } from '../data/tourData';
import { ResilientImage } from './ResilientImage';

const CAMPAIGN_FRAMES = [
  {
    id: 'plate-01',
    plate: 'Plate 01',
    title: 'Center Stage Piano & Brass',
    location: 'Royal Albert Hall, London',
    src: TOUR_IMAGES.heroStage,
    alt: 'Sora Vale performing at grand piano surrounded by chamber strings under warm amber stage beam',
  },
  {
    id: 'plate-02',
    plate: 'Plate 02',
    title: 'Prepared Keys & Modular Racks',
    location: 'Salle Pleyel, Paris',
    src: TOUR_IMAGES.concertCloseup,
    alt: 'Close-up live performance on prepared grand piano and analog synthesizer',
  },
  {
    id: 'plate-03',
    plate: 'Plate 03',
    title: 'Tungsten Pillars & Haze',
    location: 'Tempodrom, Berlin',
    src: TOUR_IMAGES.concertBeams,
    alt: 'Wide architectural view of concert stage with vertical tungsten lighting pillars',
  },
  {
    id: 'plate-04',
    plate: 'Plate 04',
    title: 'The Audience Silence',
    location: 'Brooklyn Paramount, New York',
    src: TOUR_IMAGES.concertCrowd,
    alt: 'Audience gathered inside illuminated historic concert theater',
  },
  {
    id: 'plate-05',
    plate: 'Plate 05',
    title: 'Pre-Doors Reverberation Study',
    location: 'Walt Disney Concert Hall, Los Angeles',
    src: TOUR_IMAGES.venueHall,
    alt: 'Tiered European and American concert hall acoustics before evening doors',
  },
] as const;

export const PhotographyGallery: React.FC = () => {
  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-[#11100F] text-[#F2E9D8] py-24 lg:py-32 border-t border-[#C9B99A]/18"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#C9B99A]/20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2.5">
              Campaign Monograph · Live Archive
            </p>
            <h2
              className="font-display font-medium tracking-[-0.02em] text-[#F2E9D8] leading-[1.0]"
              style={{ fontSize: 'clamp(2.4rem, 4.4vw, 4.1rem)', textWrap: 'balance' }}
            >
              Atmosphere in <span className="italic text-[#C9B99A]">Shadow &amp; Amber</span>
            </h2>
          </div>

          <p className="text-sm text-[#C9B99A]/80 max-w-sm leading-relaxed">
            Selected archival photographs from rehearsals and European preview residencies,
            shot exclusively on medium-format film.
          </p>
        </div>

        {/* Asymmetric Overlapping Luxury Fashion Campaign Grid */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Primary Wide Frame */}
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 group"
          >
            <div className="relative aspect-[16/10] overflow-hidden border border-[#C9B99A]/25 bg-[#181614]">
              <ResilientImage
                src={CAMPAIGN_FRAMES[0].src}
                alt={CAMPAIGN_FRAMES[0].alt}
                fallbackTitle={CAMPAIGN_FRAMES[0].title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#11100F]/80 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C65D32]">
                    {CAMPAIGN_FRAMES[0].plate}
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#F2E9D8] mt-0.5">
                    {CAMPAIGN_FRAMES[0].title}
                  </p>
                </div>
                <span className="hidden sm:inline font-mono text-[11px] text-[#C9B99A]">
                  {CAMPAIGN_FRAMES[0].location}
                </span>
              </div>
            </div>
          </motion.figure>

          {/* Overlapping Offset Portrait Frame */}
          <motion.figure
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 lg:mt-16 group"
          >
            <div className="relative aspect-[4/5] overflow-hidden border border-[#C9B99A]/25 bg-[#181614]">
              <ResilientImage
                src={CAMPAIGN_FRAMES[1].src}
                alt={CAMPAIGN_FRAMES[1].alt}
                fallbackTitle={CAMPAIGN_FRAMES[1].title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#11100F]/85 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32]">
                  {CAMPAIGN_FRAMES[1].plate}
                </p>
                <p className="font-display italic text-2xl text-[#F2E9D8] mt-0.5">
                  {CAMPAIGN_FRAMES[1].title}
                </p>
                <p className="font-mono text-[11px] text-[#C9B99A]/75 mt-1">
                  {CAMPAIGN_FRAMES[1].location}
                </p>
              </div>
            </div>
          </motion.figure>
        </div>

        {/* Horizontal Scroll Campaign Gallery Rail */}
        <div className="mt-14 pt-10 border-t border-[#C9B99A]/18">
          <div className="flex items-center justify-between mb-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C9B99A]/75">
              Archival Plates 03 — 05
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C65D32]">
              Scroll Horizontally
            </span>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto no-scrollbar pb-2 md:pb-0">
            {CAMPAIGN_FRAMES.slice(2).map((frame, idx) => (
              <motion.figure
                key={frame.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="min-w-[290px] md:min-w-0 group"
              >
                <div className="relative aspect-[4/3] overflow-hidden border border-[#C9B99A]/20 bg-[#181614]">
                  <ResilientImage
                    src={frame.src}
                    alt={frame.alt}
                    fallbackTitle={frame.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C65D32]">
                      {frame.plate}
                    </span>
                    <p className="font-display text-xl text-[#F2E9D8] mt-0.5">
                      {frame.title}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#C9B99A]/70 text-right shrink-0">
                    {frame.location.split(',')[0]}
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
