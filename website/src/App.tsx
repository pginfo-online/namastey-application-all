import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { ArtistDetailPage } from './components/ArtistDetailPage';
import { AttendShowModal } from './components/AttendShowModal';
import { BookWelcomeModule } from './components/BookWelcomeModule';
import { BookShowModal } from './components/BookShowModal';
import { CategoriesSection } from './components/CategoriesSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HomeExploreHub } from './components/HomeExploreHub';
import { MobileAppSection } from './components/MobileAppSection';
import { CursorGlow } from './components/MotionPrimitives';
import {
  AiFinderModal,
  AuthModal,
  CategoryDetailModal,
  HostDetailModal,
  MyBookingsModal,
  SearchModal,
  WelcomeDetailModal,
  WishlistModal,
} from './components/NamasteyModals';
import { useWishlist } from './hooks/useWishlist';
import { Navbar } from './components/Navbar';
import { PageHeroBanner } from './components/PageHeroBanner';
import { PageIntro } from './components/PageIntro';
import { TopHostsSection } from './components/TopHostsSection';
import { UpcomingWelcomesSection } from './components/UpcomingWelcomesSection';
import { WorkGallerySection } from './components/WorkGallerySection';
import { WORK_GALLERY_ITEMS } from './data/workGalleryData';
import { getArtistIdFromRoute, normalizeRoute, type PageRoute } from './routes';
import {
  TOP_HOSTS,
  WELCOME_CATEGORIES,
  type UpcomingWelcome,
  type WelcomeCategory,
} from './data/namasteyData';
import {
  ApiError,
  apiService,
  getStoredToken,
  setOnUnauthorized,
  setStoredToken,
  type LiveArtistItem,
} from './services/api';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [liveArtists, setLiveArtists] = useState<LiveArtistItem[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [shows, setShows] = useState<any[]>([]);
  const [prefillNotes, setPrefillNotes] = useState('');

  const [authOpen, setAuthOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [selectedHost, setSelectedHost] = useState<LiveArtistItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<WelcomeCategory | null>(null);
  const [selectedWelcome, setSelectedWelcome] = useState<UpcomingWelcome | null>(null);
  const [showBookingArtist, setShowBookingArtist] = useState<LiveArtistItem | null>(null);
  const [initialShowEventType, setInitialShowEventType] = useState<string | undefined>(undefined);
  const [attendShowArtist, setAttendShowArtist] = useState<LiveArtistItem | null>(null);
  const wishlist = useWishlist();
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() =>
    normalizeRoute(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => setCurrentRoute(normalizeRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (route: PageRoute) => {
    if (window.location.pathname !== route) {
      window.history.pushState({}, '', route);
    }
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadBookings = () => {
    apiService
      .getMyBookings()
      .then((res) => setBookings(res.data.bookings || []))
      .catch(() => {});
    apiService
      .getMyShows()
      .then((res) => setShows(res.data?.shows || []))
      .catch(() => {});
  };

  const openBookShowModal = (artist: LiveArtistItem, fnType?: string) => {
    setInitialShowEventType(fnType);
    setShowBookingArtist(artist);
  };

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
      setBookings([]);
      setShows([]);
      setAuthOpen(true);
    });

    // Load live artists published from artist-mobile / backend
    apiService
      .getPublicArtists()
      .then((list) => setLiveArtists(list))
      .catch(() => {});

    // Restore auth session (only clear token on 401/403; preserve session on transient network/5xx errors)
    if (getStoredToken()) {
      apiService
        .getMe()
        .then((res) => {
          setUser(res.data.user);
          loadBookings();
        })
        .catch((err) => {
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            setStoredToken(null);
          }
        });
    }

    return () => setOnUnauthorized(null);
  }, []);

  const allHosts = useMemo(() => [...liveArtists, ...TOP_HOSTS], [liveArtists]);

  const allAvailableArtists = useMemo(() => {
    const map = new Map<string, LiveArtistItem>();
    for (const a of allHosts) map.set(a.id, a);
    for (const c of WELCOME_CATEGORIES) {
      for (const a of c.artists) {
        if (!map.has(a.id)) map.set(a.id, a);
      }
    }
    return Array.from(map.values());
  }, [allHosts]);

  const liveCountsByCat = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of liveArtists) {
      counts[a.categoryId] = (counts[a.categoryId] || 0) + 1;
    }
    return counts;
  }, [liveArtists]);

  const openArtistPage = (artist: LiveArtistItem) => {
    setSelectedHost(null);
    navigate(`/artist/${encodeURIComponent(artist.id)}`);
  };

  const activeArtistId = getArtistIdFromRoute(currentRoute);
  const activeArtist = useMemo(() => {
    if (!activeArtistId) return null;
    return allAvailableArtists.find((a) => a.id === activeArtistId) || null;
  }, [activeArtistId, allAvailableArtists]);

  const scrollToBookWelcome = (note = '') => {
    if (note) setPrefillNotes(note);
    navigate('/book-welcome');
  };

  const handleAuthSuccess = (loggedUser: any, token: string) => {
    setStoredToken(token);
    setUser(loggedUser);
    loadBookings();
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    setBookings([]);
    setShows([]);
    setPrefillNotes('');
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#11100F] text-[#F2E9D8] relative">
        <PageIntro />
        <CursorGlow />

        <Navbar
          user={user}
          currentRoute={currentRoute}
          wishlistCount={wishlist.items.length}
          onNavigate={navigate}
          onBookWelcomeClick={() => scrollToBookWelcome()}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAiFinder={() => setAiOpen(true)}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenMyBookings={() => {
            if (user) loadBookings();
            setBookingsOpen(true);
          }}
          onOpenWishlist={() => setWishlistOpen(true)}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentRoute}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentRoute === '/' && (
                <>
                  <HeroSection
                    onBookWelcome={scrollToBookWelcome}
                    onExploreCategories={() => navigate('/categories')}
                  />
                  <HomeExploreHub
                    hosts={allHosts}
                    categories={WELCOME_CATEGORIES}
                    liveCountsByCat={liveCountsByCat}
                    onNavigate={navigate}
                    onSelectHost={openArtistPage}
                    onSelectCategory={setSelectedCategory}
                  />
                  <MobileAppSection />
                </>
              )}

              {currentRoute === '/top-hosts' && (
                <>
                  <PageHeroBanner
                    eyebrow="Curated Talent Roster"
                    title="Top Hosts & Performers"
                    subtitle="Discover verified singers, DJs, emcees, and celebrity performers ready to elevate your guest welcome or live stage."
                    backgroundImage="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80"
                    stats={[
                      { label: 'Verified Artists', value: `${allHosts.length}+` },
                      { label: 'Cities Covered', value: '18+' },
                    ]}
                    primaryCta={{
                      label: 'Book a Welcome',
                      onClick: () => scrollToBookWelcome(),
                    }}
                    onBackHome={navigate}
                  />
                  <TopHostsSection hosts={allHosts} onSelectHost={openArtistPage} />
                </>
              )}

              {currentRoute === '/book-welcome' && (
                <>
                  <PageHeroBanner
                    eyebrow="Signature Concierge"
                    title="Book a Welcome"
                    subtitle="Design a bespoke arrival experience—from traditional floral & dhol welcomes at airports to luxury hotel & wedding receptions."
                    backgroundImage="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80"
                    stats={[
                      { label: 'Curated Themes', value: '6+' },
                      { label: 'Starting At', value: '₹7,999' },
                    ]}
                    primaryCta={{
                      label: 'Browse Artists',
                      onClick: () => navigate('/top-hosts'),
                    }}
                    onBackHome={navigate}
                  />
                  <BookWelcomeModule
                    user={user}
                    prefillNotes={prefillNotes}
                    onRequireAuth={() => setAuthOpen(true)}
                    onBookingCreated={(b) => setBookings((prev) => [b, ...prev])}
                  />
                </>
              )}

              {currentRoute === '/categories' && (
                <>
                  <PageHeroBanner
                    eyebrow="12 Live Act Categories"
                    title="Explore Categories"
                    subtitle="Choose from soulful vocalists, live music bands, party DJs, stand-up comedians, illusionists, and celebrity anchors."
                    backgroundImage="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=80"
                    stats={[
                      { label: 'Categories', value: `${WELCOME_CATEGORIES.length}` },
                      { label: 'Live Acts', value: `${allHosts.length}+` },
                    ]}
                    primaryCta={{
                      label: 'View Work Gallery',
                      onClick: () => navigate('/work-gallery'),
                    }}
                    onBackHome={navigate}
                  />
                  <CategoriesSection
                    categories={WELCOME_CATEGORIES}
                    liveCountsByCat={liveCountsByCat}
                    onSelectCategory={setSelectedCategory}
                  />
                </>
              )}

              {currentRoute === '/work-gallery' && (
                <>
                  <PageHeroBanner
                    eyebrow="Client Portfolio"
                    title="Work Gallery"
                    subtitle="Explore our recent conferences, award ceremonies, product launches, and destination weddings crafted for leading brands."
                    backgroundImage="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80"
                    stats={[
                      { label: 'Featured Events', value: `${WORK_GALLERY_ITEMS.length}` },
                      { label: 'Categories', value: '5' },
                    ]}
                    primaryCta={{
                      label: 'Plan Your Event',
                      onClick: () => scrollToBookWelcome('Inspired by Namastey Work Gallery'),
                    }}
                    onBackHome={navigate}
                  />
                  <WorkGallerySection
                    onBookSimilar={(item) =>
                      scrollToBookWelcome(`Interested in event setup like ${item.title} (${item.category})`)
                    }
                  />
                </>
              )}

              {currentRoute === '/upcoming' && (
                <>
                  <PageHeroBanner
                    eyebrow="Live Calendar"
                    title="Upcoming Welcomes"
                    subtitle="Preview upcoming signature welcome productions and reserve curated hospitality experiences across India."
                    backgroundImage="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=80"
                    stats={[
                      { label: 'Featured', value: 'Live' },
                      { label: 'Booking', value: 'Instant' },
                    ]}
                    primaryCta={{
                      label: 'Book a Welcome',
                      onClick: () => scrollToBookWelcome(),
                    }}
                    onBackHome={navigate}
                  />
                  <UpcomingWelcomesSection onSelectWelcome={setSelectedWelcome} />
                </>
              )}

              {activeArtistId && (
                <ArtistDetailPage
                  artist={activeArtist}
                  relatedArtists={allAvailableArtists.filter((a) => a.id !== activeArtistId)}
                  isWishlisted={activeArtist ? wishlist.isWishlisted(activeArtist.id) : false}
                  onToggleWishlist={wishlist.toggleWishlist}
                  onNavigate={navigate}
                  onSelectArtist={openArtistPage}
                  onBookShow={openBookShowModal}
                  onAttendShow={setAttendShowArtist}
                  onBookWelcome={scrollToBookWelcome}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer onNavigate={navigate} />

        {/* Stylish Floating Ask AI Button at Right Bottom Corner */}
        <motion.button
          type="button"
          onClick={() => setAiOpen((prev) => !prev)}
          aria-label="Ask AI Welcome Finder"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 h-12 rounded-full bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] border border-[#F2E9D8]/30 shadow-2xl font-mono text-xs uppercase tracking-[0.16em] cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask AI</span>
        </motion.button>

        {/* Modals */}
        <AuthModal
          open={authOpen}
          user={user}
          onClose={() => setAuthOpen(false)}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
        />
        <CategoryDetailModal
          category={selectedCategory}
          liveArtists={liveArtists}
          isWishlisted={wishlist.isWishlisted}
          onToggleWishlist={wishlist.toggleWishlist}
          onClose={() => setSelectedCategory(null)}
          onViewArtist={openArtistPage}
          onBookWelcome={scrollToBookWelcome}
          onBookShow={openBookShowModal}
          onAttendShow={setAttendShowArtist}
        />
        <HostDetailModal
          host={selectedHost}
          onClose={() => setSelectedHost(null)}
          onBookWelcome={scrollToBookWelcome}
          onBookShow={openBookShowModal}
        />
        <BookShowModal
          artist={showBookingArtist}
          user={user}
          initialEventType={initialShowEventType}
          onClose={() => {
            setShowBookingArtist(null);
            setInitialShowEventType(undefined);
          }}
          onRequireAuth={() => setAuthOpen(true)}
          onShowBooked={() => loadBookings()}
        />
        <AttendShowModal
          artist={attendShowArtist}
          user={user}
          onClose={() => setAttendShowArtist(null)}
          onRequireAuth={() => setAuthOpen(true)}
          onShowBooked={() => loadBookings()}
        />
        <WelcomeDetailModal
          welcome={selectedWelcome}
          onClose={() => setSelectedWelcome(null)}
          onBookWelcome={scrollToBookWelcome}
        />
        <AiFinderModal
          open={aiOpen}
          onClose={() => setAiOpen(false)}
          onBookRecommendation={scrollToBookWelcome}
        />
        <SearchModal
          open={searchOpen}
          hosts={allHosts}
          categories={WELCOME_CATEGORIES}
          onClose={() => setSearchOpen(false)}
          onSelectHost={openArtistPage}
          onSelectCategory={setSelectedCategory}
        />
        <MyBookingsModal
          open={bookingsOpen}
          user={user}
          bookings={bookings}
          shows={shows}
          onClose={() => setBookingsOpen(false)}
          onRefresh={loadBookings}
          onRequireAuth={() => setAuthOpen(true)}
        />
        <WishlistModal
          open={wishlistOpen}
          items={wishlist.items}
          onClose={() => setWishlistOpen(false)}
          onRemove={wishlist.removeFromWishlist}
          onViewArtist={openArtistPage}
          onBookShow={openBookShowModal}
        />
      </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
