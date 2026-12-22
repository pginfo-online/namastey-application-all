import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import type { PageRoute } from '../routes';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const linkClass =
    'text-sm text-[#F2E9D8]/70 hover:text-[#C65D32] transition-colors cursor-pointer inline-flex items-center gap-1.5 group';

  return (
    <footer className="relative bg-[#0C0B0A] border-t border-[#C9B99A]/20 text-[#F2E9D8] overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 w-[560px] h-[200px] rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #C65D32 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-6 lg:px-12 pt-16 pb-10">
        {/* Top CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 p-6 sm:p-8 rounded-sm bg-gradient-to-r from-[#181512] via-[#1C1714] to-[#161412] border border-[#C9B99A]/20 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C65D32] mb-1.5 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Ready to Host?
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#F2E9D8]">
              Create an Unforgettable Welcome &amp; Live Show
            </h3>
            <p className="text-xs sm:text-sm text-[#F2E9D8]/65 mt-1">
              From VIP airport arrivals to grand corporate conferences and destination weddings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/book-welcome')}
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-sm bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] font-mono text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer"
          >
            <span>Book a Welcome</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#C9B99A]/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-3.5"
            >
              <img
                src="/logo.png"
                alt="Namastey"
                className="w-11 h-11 rounded-xl border border-[#C9B99A]/30 object-cover"
              />
              <div>
                <p className="font-display text-2xl font-medium tracking-wide text-[#F2E9D8]">
                  Namastey
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9B99A]/75">
                  Welcome Like Never Before
                </p>
              </div>
            </a>
            <p className="text-sm text-[#F2E9D8]/60 leading-relaxed max-w-sm">
              India&apos;s curated marketplace for live artists, celebrity hosts, corporate event
              productions, and signature VIP welcome experiences.
            </p>
          </div>

          {/* Pages Column */}
          <div className="lg:col-span-3 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9B99A] mb-4">
              Explore Pages
            </p>
            <div className="flex flex-col gap-2.5">
              <button type="button" onClick={() => onNavigate('/')} className={linkClass}>
                <span>Home</span>
              </button>
              <button type="button" onClick={() => onNavigate('/top-hosts')} className={linkClass}>
                <span>Top Hosts</span>
              </button>
              <button type="button" onClick={() => onNavigate('/categories')} className={linkClass}>
                <span>Categories</span>
              </button>
              <button type="button" onClick={() => onNavigate('/book-welcome')} className={linkClass}>
                <span>Book a Welcome</span>
              </button>
              <button type="button" onClick={() => onNavigate('/work-gallery')} className={linkClass}>
                <span>Work Gallery</span>
              </button>
              <button type="button" onClick={() => onNavigate('/upcoming')} className={linkClass}>
                <span>Upcoming Welcomes</span>
              </button>
            </div>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-2 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9B99A] mb-4">
              Experiences
            </p>
            <ul className="space-y-2.5 text-sm text-[#F2E9D8]/65">
              <li>Airport VIP Welcomes</li>
              <li>Corporate Conferences</li>
              <li>Award Ceremonies</li>
              <li>Product Launches</li>
              <li>Destination Weddings</li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9B99A] mb-4">
              Connect
            </p>
            <div className="space-y-3 text-sm text-[#F2E9D8]/70">
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#C65D32] shrink-0" />
                <span>Mumbai • New Delhi • Bengaluru • Goa</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C65D32] shrink-0" />
                <span>+91 98765 43210</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C65D32] shrink-0" />
                <span>concierge@namastey.in</span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C9B99A]/60 font-mono">
          <p>© {new Date().getFullYear()} Namastey. All rights reserved.</p>
          <p>Crafted for Live Artists, Hosts &amp; Unforgettable Welcomes</p>
        </div>
      </div>
    </footer>
  );
};
