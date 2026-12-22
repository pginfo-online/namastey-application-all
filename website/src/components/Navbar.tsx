import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Menu, Search, Sparkles, User, X } from 'lucide-react';
import { MagneticButton } from './MotionPrimitives';
import type { PageRoute } from '../routes';

interface NavbarProps {
  user: any;
  currentRoute: PageRoute;
  wishlistCount?: number;
  onNavigate: (route: PageRoute) => void;
  onBookWelcomeClick: () => void;
  onOpenSearch: () => void;
  onOpenAiFinder: () => void;
  onOpenAuth: () => void;
  onOpenMyBookings: () => void;
  onOpenWishlist?: () => void;
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: '/', label: 'Home' },
  { route: '/top-hosts', label: 'Top Hosts' },
  { route: '/categories', label: 'Categories' },
  { route: '/work-gallery', label: 'Work Gallery' },
  { route: '/upcoming', label: 'Upcoming' },
];

export const Navbar: React.FC<NavbarProps> = ({
  user,
  currentRoute,
  wishlistCount = 0,
  onNavigate,
  onBookWelcomeClick,
  onOpenSearch,
  onOpenAiFinder,
  onOpenAuth,
  onOpenMyBookings,
  onOpenWishlist,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#11100F]/95 border-b border-[#C9B99A]/20 backdrop-blur-md'
          : 'bg-gradient-to-b from-[#11100F]/85 via-[#11100F]/35 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 h-16 sm:h-[76px] flex items-center justify-between gap-4">
        {/* Left: Namastey Icon + Serif Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          className="flex items-center gap-3 shrink-0 group"
        >
          <img
            src="/logo.png"
            alt="Namastey"
            className="w-9 h-9 rounded-xl border border-[#C9B99A]/30 object-cover"
          />
          <span className="font-display text-2xl sm:text-[28px] font-medium tracking-[0.04em] text-[#F2E9D8] whitespace-nowrap">
            Namastey
          </span>
        </a>

        {/* Center: Editorial Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8 text-[11px] font-medium uppercase tracking-[0.22em] text-[#F2E9D8]/75"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.route);
                }}
                className={`group relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#F2E9D8]' : 'hover:text-[#C9B99A]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#C65D32]"
                  />
                )}
              </a>
            );
          })}
          <button
            type="button"
            onClick={onOpenMyBookings}
            className="py-1.5 hover:text-[#C9B99A] transition-colors whitespace-nowrap uppercase tracking-[0.22em] cursor-pointer"
          >
            My Bookings
          </button>
        </nav>

        {/* Right: Search, AI Finder, User, Book a Welcome CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search welcomes and artists"
            className="w-10 h-10 flex items-center justify-center border border-[#C9B99A]/25 bg-[#1B1917]/80 text-[#F2E9D8] hover:border-[#C65D32] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? 'Account' : 'Sign In'}
            className="inline-flex items-center gap-2 px-3 h-10 border border-[#C9B99A]/25 bg-[#1B1917]/80 text-[11px] uppercase tracking-[0.14em] text-[#F2E9D8] hover:border-[#C65D32] transition-colors cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#C9B99A]" />
            <span className="hidden sm:inline">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          </button>

          {onOpenWishlist && (
            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label="Wish Booking List"
              className="relative w-10 h-10 flex items-center justify-center border border-[#C9B99A]/25 bg-[#1B1917]/80 text-[#F2E9D8] hover:border-[#C65D32] transition-colors cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#C65D32] text-[#C65D32]' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C65D32] text-[10px] font-mono font-bold text-white flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>
          )}

          <MagneticButton
            type="button"
            onClick={onBookWelcomeClick}
            className="hidden sm:inline-flex px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] border border-[#C65D32] transition-colors duration-200 whitespace-nowrap cursor-pointer"
          >
            Book a Welcome
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 bg-[#11100F]/90 border border-[#C9B99A]/25 text-[#F2E9D8] hover:border-[#C65D32] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-t border-[#C9B99A]/20 bg-[#11100F] px-6 py-5 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.route);
                }}
                className={`py-3 border-b border-[#C9B99A]/12 text-xs uppercase tracking-[0.22em] ${
                  currentRoute === item.route
                    ? 'text-[#C65D32] font-semibold'
                    : 'text-[#F2E9D8]/85 hover:text-[#C65D32]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenMyBookings();
              }}
              className="py-3 text-left border-b border-[#C9B99A]/12 text-xs uppercase tracking-[0.22em] text-[#F2E9D8]/85 hover:text-[#C65D32]"
            >
              My Bookings
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookWelcomeClick();
              }}
              className="mt-3 py-3 bg-[#C65D32] text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#F2E9D8]"
            >
              Book a Welcome
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
