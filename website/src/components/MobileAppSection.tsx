import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Sparkles, Star } from 'lucide-react';

const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.worknai.namasteyyy&pcampaignid=web_share';

const GooglePlayBadge: React.FC<{ href: string }> = ({ href }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-[#09090B] border border-[#C9B99A]/30 hover:border-[#C65D32] transition-colors group"
  >
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#34A853" d="M3.6 2.3c-.4.4-.6 1-.6 1.7v16c0 .7.2 1.3.6 1.7l.1.1 9-9v-.2l-9-9-.1.1z" />
      <path fill="#FBBC05" d="M15.7 15.1l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1 0z" />
      <path fill="#EA4335" d="M15.8 15l-3.1-3.1-9.1 9.1c.3.4.9.4 1.6.1l10.6-6.1z" />
      <path fill="#4285F4" d="M15.8 9L5.2 2.9C4.5 2.5 3.9 2.6 3.6 3l9.1 9.1L15.8 9z" />
    </svg>
    <div className="text-left leading-tight">
      <p className="text-[9px] uppercase tracking-[0.12em] text-[#F2E9D8]/70">Get it on</p>
      <p className="text-xs font-semibold text-[#F2E9D8] group-hover:text-[#C65D32] transition-colors">
        Google Play
      </p>
    </div>
  </a>
);

const AppStoreBadge: React.FC<{ href: string }> = ({ href }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-[#09090B] border border-[#C9B99A]/30 hover:border-[#C65D32] transition-colors group"
  >
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#F2E9D8] shrink-0" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.68-.83 1.14-1.98 1.01-3.13-.98.04-2.17.65-2.87 1.48-.62.72-1.17 1.89-1.02 3.01 1.1.08 2.2-.53 2.88-1.36z" />
    </svg>
    <div className="text-left leading-tight">
      <p className="text-[9px] uppercase tracking-[0.08em] text-[#F2E9D8]/70">Download on the</p>
      <p className="text-xs font-semibold text-[#F2E9D8] group-hover:text-[#C65D32] transition-colors">
        App Store
      </p>
    </div>
  </a>
);

export const MobileAppSection: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-[#1A130F] via-[#14110F] to-[#11100F] border-t border-[#C9B99A]/15 py-20 overflow-hidden">
      {/* Ambient Warm Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[560px] h-[360px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #C65D32 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left: Copy + Download CTAs */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6 space-y-6"
        >
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#241914] border border-[#C65D32]/40 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9B99A]">
            <Star className="w-3 h-3 text-[#C65D32] fill-[#C65D32]" />
            Namastey Mobile App
          </span>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#F2E9D8] leading-[1.06]">
            Your Next Event <br className="hidden sm:block" />
            Starts with a Tap.
          </h2>

          <p className="text-sm sm:text-base text-[#F2E9D8]/70 max-w-lg leading-relaxed">
            Download the Namastey app to book VIP welcomes, explore verified live artists, view
            portfolios, and manage your event plans wherever you go.
          </p>

          <div>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] font-semibold text-sm shadow-xl shadow-[#C65D32]/25 transition-all hover:scale-[1.03]"
            >
              <span>Download the App</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A]/70 mb-2">
                Customer App
              </p>
              <div className="flex flex-wrap gap-3">
                <GooglePlayBadge href={PLAY_STORE_URL} />
                <AppStoreBadge href={PLAY_STORE_URL} />
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A]/70 mb-2">
                Artist / Vendor App
              </p>
              <div className="flex flex-wrap gap-3">
                <GooglePlayBadge href={PLAY_STORE_URL} />
                <AppStoreBadge href={PLAY_STORE_URL} />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: 3 Realistic Angled Phone Mockups */}
        <div className="lg:col-span-6 flex items-center justify-center gap-3 sm:gap-5 pt-4 lg:pt-0">
          {/* Left Phone: Artist Profile Screen */}
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: -7 }}
            whileInView={{ opacity: 1, y: 12, rotate: -7 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            whileHover={{ y: -4, rotate: -4 }}
            className="hidden sm:flex flex-col w-[178px] h-[356px] rounded-[30px] bg-gradient-to-b from-[#2A2623] to-[#0B0B0D] p-[3px] shadow-2xl shrink-0"
          >
            <div className="flex-1 rounded-[27px] bg-[#0D0D10] overflow-hidden flex flex-col relative">
              {/* Dynamic Island */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 w-14 h-3.5 rounded-full bg-black" />

              {/* Cover Image */}
              <div className="relative h-28 shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=400&q=80"
                  alt="Live Performer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D10] via-[#0D0D10]/30 to-transparent" />
              </div>

              <div className="px-3 -mt-6 relative z-10 flex-1 flex flex-col justify-between pb-3">
                <div>
                  <div className="flex items-end justify-between mb-1.5">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80"
                      alt="Aarav Mehta"
                      className="w-11 h-11 rounded-full object-cover border-2 border-[#C65D32]"
                    />
                    <span className="px-2 py-0.5 rounded-full bg-[#1C1C22] border border-white/10 text-[9px] font-mono text-[#F2E9D8] inline-flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 text-[#C65D32] fill-[#C65D32]" />
                      4.9
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white leading-tight">Aarav Mehta</p>
                  <p className="text-[9px] text-[#C65D32] font-medium">Sufi &amp; Acoustic Singer</p>

                  <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                    <div className="p-1.5 rounded-lg bg-[#16161B] border border-white/10">
                      <p className="text-[8px] text-zinc-400">Shows</p>
                      <p className="text-[10px] font-bold text-white">120+</p>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[#16161B] border border-white/10">
                      <p className="text-[8px] text-zinc-400">Starting</p>
                      <p className="text-[10px] font-bold text-white">₹14,999</p>
                    </div>
                  </div>

                  <p className="text-[9px] text-zinc-400 mt-2 leading-relaxed line-clamp-3">
                    Curated VIP arrival welcomes, Sufi mehfils &amp; corporate gala performances across India.
                  </p>
                </div>

                <div className="py-2 rounded-xl bg-[#C65D32] text-center text-[10px] font-bold text-white shadow-lg">
                  Book Live Show
                </div>
              </div>
            </div>
          </motion.div>

          {/* Center Main Phone: Namastey Home Screen */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -8 }}
            className="flex flex-col w-[212px] sm:w-[224px] h-[412px] rounded-[34px] bg-gradient-to-b from-[#463E37] to-[#12100E] p-[3px] shadow-2xl z-10 shrink-0"
          >
            <div className="flex-1 rounded-[31px] bg-[#09090B] overflow-hidden flex flex-col relative">
              {/* Top Status + Dynamic Island */}
              <div className="pt-2.5 pb-1.5 px-4 flex items-center justify-between">
                <span className="text-[9px] font-semibold text-white/80">9:41</span>
                <div className="w-16 h-4 rounded-full bg-black border border-white/10" />
                <span className="text-[9px] font-semibold text-white/80">5G</span>
              </div>

              {/* App Header */}
              <div className="px-3.5 py-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <img src="/logo.png" alt="Namastey" className="w-5 h-5 rounded-md object-cover" />
                  <span className="text-xs font-bold text-white">Namastey</span>
                </div>
                <Sparkles className="w-3.5 h-3.5 text-[#C65D32]" />
              </div>

              <div className="px-3 space-y-2.5 flex-1 overflow-hidden">
                {/* Top Hosts Avatars */}
                <div>
                  <p className="text-[9px] font-semibold text-zinc-400 mb-1.5">Top Hosts</p>
                  <div className="flex items-center gap-2.5">
                    {[
                      {
                        name: 'Aarav',
                        img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
                      },
                      {
                        name: 'Rhea',
                        img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
                      },
                      {
                        name: 'Kabir',
                        img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
                      },
                      {
                        name: 'Meera',
                        img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
                      },
                    ].map((h) => (
                      <div key={h.name} className="flex flex-col items-center">
                        <img
                          src={h.img}
                          alt={h.name}
                          className="w-9 h-9 rounded-full object-cover border border-[#C65D32]/70"
                        />
                        <span className="text-[8px] text-zinc-300 mt-0.5">{h.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Book a Welcome Hero Card */}
                <div className="relative h-24 rounded-2xl overflow-hidden border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80"
                    alt="Book a Welcome"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent p-2.5 flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-mono uppercase text-[#C65D32]">Signature</span>
                      <p className="text-xs font-bold text-white leading-tight">Book a Welcome</p>
                    </div>
                    <span className="self-start px-2.5 py-1 rounded-full bg-[#C65D32] text-[8px] font-bold text-white">
                      Book Now →
                    </span>
                  </div>
                </div>

                {/* 2x2 Category Photo Grid */}
                <div>
                  <p className="text-[9px] font-semibold text-zinc-400 mb-1.5">Explore Categories</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      {
                        title: 'Singers',
                        img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        title: 'DJs',
                        img: 'https://images.unsplash.com/photo-1571266028243-d220c6a8b0e2?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        title: 'Music Bands',
                        img: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=200&q=80',
                      },
                      {
                        title: 'Emcees',
                        img: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=200&q=80',
                      },
                    ].map((cat) => (
                      <div key={cat.title} className="relative h-14 rounded-xl overflow-hidden border border-white/10">
                        <img src={cat.img} alt={cat.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/45 flex items-end p-1.5">
                          <span className="text-[9px] font-bold text-white">{cat.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating Bottom Navbar */}
              <div className="mx-3 mb-2.5 mt-1 px-3 py-1.5 rounded-2xl bg-[#16161B] border border-white/10 flex items-center justify-around">
                <div className="w-2 h-2 rounded-full bg-[#C65D32]" />
                <div className="w-2 h-2 rounded-full bg-zinc-500" />
                <div className="w-6 h-6 -mt-3 rounded-full bg-[#C65D32] border-2 border-[#09090B] flex items-center justify-center">
                  <Sparkles className="w-2.5 h-2.5 text-white" />
                </div>
                <div className="w-2 h-2 rounded-full bg-zinc-500" />
                <div className="w-2 h-2 rounded-full bg-zinc-500" />
              </div>
            </div>
          </motion.div>

          {/* Right Phone: Work Gallery & Studio Screen */}
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: 7 }}
            whileInView={{ opacity: 1, y: 12, rotate: 7 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            whileHover={{ y: -4, rotate: 4 }}
            className="hidden sm:flex flex-col w-[178px] h-[356px] rounded-[30px] bg-gradient-to-b from-[#2A2623] to-[#0B0B0D] p-[3px] shadow-2xl shrink-0"
          >
            <div className="flex-1 rounded-[27px] bg-[#0D0D10] overflow-hidden flex flex-col relative p-3">
              <div className="w-14 h-3.5 rounded-full bg-black mx-auto mb-2.5" />

              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-[8px] font-mono uppercase text-[#C65D32]">Portfolio</p>
                  <p className="text-xs font-bold text-white">Work Gallery</p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#C65D32]/20 text-[8px] font-mono text-[#C65D32]">
                  20 Events
                </span>
              </div>

              <div className="space-y-2 flex-1">
                <div className="rounded-xl overflow-hidden bg-[#16161B] border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=300&q=80"
                    alt="Times Event"
                    className="w-full h-16 object-cover"
                  />
                  <div className="p-2">
                    <p className="text-[10px] font-bold text-white truncate">Times Event</p>
                    <p className="text-[8px] text-zinc-400">Conferences • Mumbai</p>
                  </div>
                </div>

                <div className="rounded-xl overflow-hidden bg-[#16161B] border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80"
                    alt="Ridicon India Award"
                    className="w-full h-16 object-cover"
                  />
                  <div className="p-2">
                    <p className="text-[10px] font-bold text-white truncate">Ridicon India Award</p>
                    <p className="text-[8px] text-emerald-400">Award Ceremonies</p>
                  </div>
                </div>
              </div>

              <div className="py-2 rounded-xl bg-white/10 border border-white/15 text-center text-[10px] font-semibold text-white">
                View All Gallery
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

