import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Download,
  Eye,
  IndianRupee,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic2,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { ArtistDetailView } from './components/ArtistDetailView';
import { BookingActionModal } from './components/BookingActionModal';
import { CatalogPlatformView } from './components/CatalogPlatformView';
import { ShowDetailModal } from './components/ShowDetailModal';
import { adminApi, getAdminToken, setAdminToken } from './services/api';

type Tab = 'overview' | 'artists' | 'bookings' | 'shows' | 'users' | 'catalog';

function downloadCsv(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]) {
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [adminUser, setAdminUser] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [artists, setArtists] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [shows, setShows] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [catalog, setCatalog] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Filters & search
  const [artistFilter, setArtistFilter] = useState('all');
  const [artistCategoryFilter, setArtistCategoryFilter] = useState('all');
  const [artistSearch, setArtistSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [showFilter, setShowFilter] = useState('all');
  const [showKindFilter, setShowKindFilter] = useState<'all' | 'function' | 'pass'>('all');
  const [showSearch, setShowSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');

  // Selected items / modals
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [selectedShow, setSelectedShow] = useState<any>(null);
  const [selectedArtist, setSelectedArtist] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'artist' | 'booking' | 'show' | 'user';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? '' : curr)), 3200);
  };

  const loadAll = async () => {
    setLoadingData(true);
    try {
      const [d, a, b, s, u, cat] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getArtists({
          approvalStatus: artistFilter,
          category: artistCategoryFilter,
          search: artistSearch,
        }),
        adminApi.getBookings({ status: bookingFilter, search: bookingSearch }),
        adminApi.getShows({ status: showFilter, search: showSearch }),
        adminApi.getUsers({ role: userRoleFilter, search: userSearch }),
        catalog ? Promise.resolve(catalog) : adminApi.getCatalogData(),
      ]);
      setStats(d.data);
      setArtists(a.data.artists || []);
      setBookings(b.data.bookings || []);
      setShows(s.data.shows || []);
      setUsers(u.data.users || []);
      if (!catalog) setCatalog(cat);
    } catch (e: any) {
      console.error(e);
      showToast(e.message || 'Failed to refresh data');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    adminApi
      .getMe()
      .then((res) => {
        const u = res.data.user;
        if (u?.role === 'admin' || u?.role === 'super_admin') {
          setAdminUser(u);
        } else {
          setAdminToken(null);
        }
      })
      .catch(() => setAdminToken(null))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (adminUser) loadAll();
  }, [adminUser, artistFilter, artistCategoryFilter, bookingFilter, showFilter, userRoleFilter]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminApi.login(email.trim(), password);
      const { user, token } = res.data;
      if (user?.role !== 'admin' && user?.role !== 'super_admin') {
        setLoginError('Access denied: Admin account required.');
        setLoggingIn(false);
        return;
      }
      setAdminToken(token);
      setAdminUser(user);
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setAdminUser(null);
  };

  const handleArtistApproval = async (
    id: string,
    status: 'approved' | 'rejected' | 'pending',
    rejectionReason = ''
  ) => {
    const res = await adminApi.updateArtistApproval(id, status, rejectionReason);
    if (selectedArtist && selectedArtist._id === id && res?.data?.artist) {
      setSelectedArtist(res.data.artist);
    }
    showToast(`Artist marked ${status}`);
    loadAll();
  };

  const handleUserToggle = async (id: string, currentActive: boolean) => {
    await adminApi.updateUserStatus(id, !currentActive);
    showToast(currentActive ? 'User suspended' : 'User activated');
    loadAll();
  };

  const handleUserRoleChange = async (id: string, role: 'customer' | 'artist' | 'admin') => {
    try {
      await adminApi.updateUserRole(id, role);
      showToast(`User role updated to ${role}`);
      loadAll();
    } catch (err: any) {
      showToast(err.message || 'Role update failed');
    }
  };

  const handleShowStatus = async (id: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    await adminApi.updateShowStatus(id, { status });
    showToast(`Show marked ${status}`);
    loadAll();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError('');
    try {
      if (deleteTarget.type === 'artist') {
        await adminApi.deleteArtist(deleteTarget.id);
        if (selectedArtist?._id === deleteTarget.id) setSelectedArtist(null);
      } else if (deleteTarget.type === 'booking') await adminApi.deleteBooking(deleteTarget.id);
      else if (deleteTarget.type === 'show') await adminApi.deleteShow(deleteTarget.id);
      else if (deleteTarget.type === 'user') await adminApi.deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      showToast('Record deleted permanently');
      await loadAll();
    } catch (err: any) {
      setActionError(err.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const filteredShows = useMemo(() => {
    return shows.filter((s) => {
      const isPass = String(s.eventType || '').toLowerCase().includes('live show pass');
      if (showKindFilter === 'pass' && !isPass) return false;
      if (showKindFilter === 'function' && isPass) return false;
      return true;
    });
  }, [shows, showKindFilter]);

  const pendingArtistsList = useMemo(
    () => artists.filter((a) => a.approvalStatus === 'pending'),
    [artists]
  );

  const selectedArtistShows = useMemo(() => {
    if (!selectedArtist) return [];
    const aid = selectedArtist._id || selectedArtist.id;
    const name = String(selectedArtist.displayName || '').toLowerCase();
    return shows.filter(
      (s) => s.artistId === aid || String(s.artistName || '').toLowerCase() === name
    );
  }, [selectedArtist, shows]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0B0A0C] flex items-center justify-center text-zinc-400">
        Loading Namastey Control Center...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-[#0B0A0C] flex items-center justify-center p-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 rounded-full bg-[#C65D32]/15 blur-3xl"
        />
        <div className="w-full max-w-md bg-[#141316]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative z-10">
          <div className="flex items-center gap-3.5 mb-6">
            <img src="/logo.png" alt="Namastey" className="w-12 h-12 rounded-xl border border-[#C65D32]/40 object-cover" />
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#F08A5D]">
                Unified Control Center
              </p>
              <h1 className="text-xl font-bold text-white">Namastey Admin</h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@namastey.com"
                required
                className="w-full h-11 px-3.5 rounded-xl bg-black/50 border border-white/10 text-sm text-white focus:border-[#C65D32] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full h-11 px-3.5 rounded-xl bg-black/50 border border-white/10 text-sm text-white focus:border-[#C65D32] outline-none"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2.5 rounded-lg">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full h-11 rounded-xl bg-[#C65D32] hover:bg-[#A7472D] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {loggingIn ? 'Signing In...' : 'Sign In to Control Center'}
            </button>

            <p className="text-[11px] text-zinc-500 text-center pt-1">
              Default dev admin: <span className="font-mono text-zinc-300">admin@namastey.com</span> /{' '}
              <span className="font-mono text-zinc-300">Admin@123</span>
            </p>
          </form>
        </div>
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'artists',
      label: 'Artists',
      icon: <Mic2 className="w-4 h-4" />,
      badge: stats?.pendingArtists || undefined,
    },
    {
      id: 'bookings',
      label: 'Welcome Bookings',
      icon: <Sparkles className="w-4 h-4" />,
      badge: stats?.pendingBookings || undefined,
    },
    { id: 'shows', label: 'Shows & Passes', icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Roles', icon: <Users className="w-4 h-4" /> },
    { id: 'catalog', label: 'Catalog & Hubs', icon: <Layers className="w-4 h-4" /> },
  ];

  const bookingRev = Number(stats?.bookingRevenue ?? 0);
  const showRev = Number(stats?.showRevenue ?? 0);
  const totalRev = Math.max(1, bookingRev + showRev);
  const bookingRevPct = Math.round((bookingRev / totalRev) * 100);
  const showRevPct = 100 - bookingRevPct;

  const topCategories = Object.entries(stats?.categoryCounts || {})
    .sort((a: any, b: any) => Number(b[1]) - Number(a[1]))
    .slice(0, 6);
  const maxCatCount = Math.max(1, ...topCategories.map((c: any) => Number(c[1])));

  return (
    <div className="min-h-screen bg-[#0B0A0C] text-zinc-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#121114]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              setSelectedArtist(null);
              setActiveTab('overview');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 text-left shrink-0 cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="Namastey"
              className="w-9 h-9 rounded-xl border border-[#C65D32]/40 object-cover"
            />
            <div>
              <p className="font-bold text-sm text-white leading-tight">Namastey Admin</p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#F08A5D]">
                Apps &amp; Web Control
              </p>
            </div>
          </button>

          {/* Desktop Horizontal Navigation */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedArtist(null);
                    setActiveTab(item.id);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C65D32] text-white font-semibold shadow-lg shadow-[#C65D32]/20'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                        active ? 'bg-black/30 text-white' : 'bg-[#C65D32]/25 text-[#F08A5D]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Admin Info + Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 border border-white/10">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-semibold truncate max-w-[130px]">{adminUser.name}</p>
                <p className="text-[10px] text-zinc-500 truncate max-w-[150px]">{adminUser.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign Out"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-xs text-zinc-300 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-zinc-300 cursor-pointer"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#121114] px-4 py-3 space-y-2">
            <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedArtist(null);
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-[#C65D32] text-white font-semibold shadow-lg shadow-[#C65D32]/20'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          active ? 'bg-black/30 text-white' : 'bg-[#C65D32]/25 text-[#F08A5D]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{adminUser.name}</p>
                  <p className="text-[11px] text-zinc-500 truncate">{adminUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-xs text-zinc-300 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-5 sm:p-8 overflow-y-auto">
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#18171C] border border-[#C65D32]/50 text-xs font-medium text-white shadow-2xl">
            {toastMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#F08A5D]">
              Namastey Ecosystem • Real-Time Sync
            </p>
            <h2 className="text-2xl font-bold capitalize mt-0.5">
              {selectedArtist ? `Artist: ${selectedArtist.displayName}` : activeTab.replace('-', ' ')}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Managing Namastey Mobile App, Artist Studio &amp; Website
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141316] border border-white/10 hover:border-[#C65D32]/50 text-xs font-medium cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin text-[#F08A5D]' : ''}`} />
              Sync Now
            </button>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && !selectedArtist && (
          <div className="space-y-6">
            {/* Primary KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                {
                  label: 'Total Revenue',
                  value: `₹${stats?.totalRevenue ?? 0}`,
                  sub: `${stats?.paidShowsCount ?? 0} paid shows`,
                  icon: <IndianRupee className="w-4 h-4 text-emerald-400" />,
                },
                {
                  label: 'Welcome Bookings',
                  value: stats?.totalBookings ?? 0,
                  sub: `${stats?.pendingBookings ?? 0} pending quote`,
                  icon: <Sparkles className="w-4 h-4 text-[#F08A5D]" />,
                },
                {
                  label: 'Shows & Passes',
                  value: stats?.totalShows ?? 0,
                  sub: `${stats?.confirmedShows ?? 0} confirmed`,
                  icon: <CalendarCheck className="w-4 h-4 text-cyan-400" />,
                },
                {
                  label: 'Artists Registered',
                  value: stats?.totalArtists ?? 0,
                  sub: `${stats?.approvedArtists ?? 0} approved`,
                  icon: <Mic2 className="w-4 h-4 text-purple-400" />,
                },
                {
                  label: 'Pending Approvals',
                  value: stats?.pendingArtists ?? 0,
                  sub: 'Needs review',
                  icon: <ShieldCheck className="w-4 h-4 text-amber-400" />,
                },
                {
                  label: 'Total Users',
                  value: stats?.totalUsers ?? 0,
                  sub: `${stats?.verifiedMobileUsers ?? 0} OTP verified`,
                  icon: <Users className="w-4 h-4 text-blue-400" />,
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-[#141316] border border-white/10 rounded-2xl p-4 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11px] text-zinc-400 font-medium">{card.label}</span>
                    {card.icon}
                  </div>
                  <p className="text-2xl font-bold font-mono">{card.value}</p>
                  <p className="text-[10px] text-zinc-500 mt-1">{card.sub}</p>
                </div>
              ))}
            </div>

            {/* Revenue Split & Category Distribution */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-5 bg-[#141316] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#F08A5D]" /> Revenue Breakdown
                  </h3>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    ₹{(bookingRev + showRev).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="h-3.5 rounded-full bg-black/50 overflow-hidden flex border border-white/10">
                  <div
                    style={{ width: `${bookingRevPct}%` }}
                    className="bg-[#C65D32] h-full transition-all"
                    title={`Welcome Bookings: ₹${bookingRev}`}
                  />
                  <div
                    style={{ width: `${showRevPct}%` }}
                    className="bg-cyan-500 h-full transition-all"
                    title={`Shows & Passes: ₹${showRev}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                    <p className="text-zinc-400 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#C65D32]" /> Welcome Packages
                    </p>
                    <p className="font-mono font-bold text-base mt-1">₹{bookingRev.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-zinc-500">{bookingRevPct}% share</p>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                    <p className="text-zinc-400 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> Artist Shows &amp; Passes
                    </p>
                    <p className="font-mono font-bold text-base mt-1">₹{showRev.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-zinc-500">{showRevPct}% share</p>
                  </div>
                </div>
              </div>

              <div className="xl:col-span-7 bg-[#141316] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Artist Supply by Category</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className="text-xs text-[#F08A5D] hover:underline cursor-pointer"
                  >
                    View Catalog &amp; Hubs
                  </button>
                </div>

                {topCategories.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4">No artist profiles submitted yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {topCategories.map(([cat, count]: any) => (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="capitalize text-zinc-300 font-medium">{String(cat).replace('-', ' ')}</span>
                          <span className="font-mono text-zinc-400">{count} artists</span>
                        </div>
                        <div className="h-2 rounded-full bg-black/50 overflow-hidden">
                          <div
                            style={{ width: `${Math.round((Number(count) / maxCatCount) * 100)}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-[#C65D32] to-amber-400"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Pending Artist Verification Queue (if any) */}
            {pendingArtistsList.length > 0 && (
              <div className="bg-[#141316] border border-amber-500/30 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-amber-300 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" /> Pending Artist Approvals ({pendingArtistsList.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setArtistFilter('pending');
                      setActiveTab('artists');
                    }}
                    className="text-xs text-amber-300 hover:underline cursor-pointer"
                  >
                    Review Queue
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {pendingArtistsList.slice(0, 3).map((a) => (
                    <div
                      key={a._id}
                      className="p-3.5 rounded-xl bg-black/45 border border-white/10 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedArtist(a)}
                        className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                      >
                        <img src={a.photo?.url} alt={a.displayName} className="w-10 h-10 rounded-full object-cover" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{a.displayName}</p>
                          <p className="text-[11px] text-zinc-400 truncate">{a.category} • {a.city}</p>
                        </div>
                      </button>
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleArtistApproval(a._id, 'approved')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[11px] font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedArtist(a)}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Latest Feeds */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Recent Welcome Bookings */}
              <div className="bg-[#141316] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-sm">Latest Welcome Bookings</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs text-[#F08A5D] cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>
                <div className="space-y-3">
                  {bookings.slice(0, 4).map((b) => (
                    <button
                      key={b._id}
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl bg-black/40 border border-white/5 hover:border-[#C65D32]/40 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{b.package?.name || 'Welcome Package'}</p>
                        <p className="text-xs text-zinc-400 truncate">
                          {b.bookingId} • {b.customerName} • {b.fromCity} → {b.toCity}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-mono font-bold">₹{b.totalAmount}</p>
                        <p className="text-[10px] text-amber-400 uppercase">{b.status}</p>
                      </div>
                    </button>
                  ))}
                  {bookings.length === 0 && <p className="text-xs text-zinc-500">No welcome bookings yet.</p>}
                </div>
              </div>

              {/* Recent Shows */}
              <div className="bg-[#141316] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-sm">Latest Shows &amp; Ticket Passes</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('shows')}
                    className="text-xs text-cyan-400 cursor-pointer"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-3">
                  {shows.slice(0, 4).map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => setSelectedShow(s)}
                      className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl bg-black/40 border border-white/5 hover:border-cyan-500/40 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{s.artistName} — {s.eventType}</p>
                        <p className="text-xs text-zinc-400 font-mono truncate">{s.bookingCode} • {s.city} • {s.customerName}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-mono font-bold">₹{s.totalAmount}</p>
                        <p className="text-[10px] text-emerald-400 uppercase">{s.paymentStatus} • {s.status}</p>
                      </div>
                    </button>
                  ))}
                  {shows.length === 0 && <p className="text-xs text-zinc-500">No show bookings yet.</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ARTIST FULL DETAIL PAGE */}
        {selectedArtist && (
          <ArtistDetailView
            artist={selectedArtist}
            artistShows={selectedArtistShows}
            onBack={() => setSelectedArtist(null)}
            onUpdateApproval={handleArtistApproval}
            onArtistUpdated={(updated) => {
              setSelectedArtist(updated);
              showToast('Artist profile updated');
              loadAll();
            }}
            onDelete={(a) => setDeleteTarget({ type: 'artist', id: a._id, label: a.displayName })}
          />
        )}

        {/* ARTISTS TAB */}
        {activeTab === 'artists' && !selectedArtist && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {['all', 'approved', 'pending', 'rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setArtistFilter(st)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
                      artistFilter === st ? 'bg-[#C65D32] text-white' : 'bg-[#141316] text-zinc-400 border border-white/10'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={artistCategoryFilter}
                  onChange={(e) => setArtistCategoryFilter(e.target.value)}
                  className="h-10 px-3 rounded-xl bg-[#141316] border border-white/10 text-xs text-zinc-200 outline-none"
                >
                  <option value="all">All Categories</option>
                  {(catalog?.categories || []).map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <div className="flex items-center gap-2 px-3 h-10 rounded-xl bg-[#141316] border border-white/10">
                  <Search className="w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={artistSearch}
                    onChange={(e) => setArtistSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadAll()}
                    placeholder="Search artists..."
                    className="bg-transparent text-xs outline-none w-40"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'namastey-artists.csv',
                      ['ID', 'Name', 'Category', 'City', 'BasePrice', 'Status', 'Available', 'Email', 'Mobile'],
                      artists.map((a) => [
                        a._id, a.displayName, a.category, a.city, a.basePrice,
                        a.approvalStatus, a.isAvailable, a.user?.email, a.user?.mobile,
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 h-10 rounded-xl bg-[#141316] border border-white/10 hover:border-white/25 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {artists.map((a) => (
                <div key={a._id} className="bg-[#141316] border border-white/10 rounded-2xl p-5 flex flex-col gap-4 hover:border-white/20 transition-colors">
                  <div
                    onClick={() => setSelectedArtist(a)}
                    className="flex items-center gap-3.5 cursor-pointer group"
                  >
                    <img src={a.photo?.url} alt={a.displayName} className="w-14 h-14 rounded-full object-cover border border-white/15 bg-black/50" />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-base truncate group-hover:text-[#F08A5D] transition-colors">{a.displayName}</h4>
                      <p className="text-xs text-blue-400 truncate">{a.specialty}</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{a.category} • {a.city} • ₹{a.basePrice}</p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-300 line-clamp-2">{a.bio}</p>
                  {a.user && (
                    <p className="text-[11px] font-mono text-zinc-500 flex items-center gap-1.5 truncate">
                      <span>{a.user.email} • {a.user.mobile}</span>
                      {a.user.isMobileVerified && (
                        <span className="text-emerald-400 font-semibold">✓OTP</span>
                      )}
                    </p>
                  )}
                  <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                      a.approvalStatus === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : a.approvalStatus === 'rejected'
                        ? 'bg-red-500/15 text-red-400'
                        : 'bg-amber-500/15 text-amber-400'
                    }`}>
                      {a.approvalStatus}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedArtist(a)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                      {a.approvalStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleArtistApproval(a._id, 'approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                      )}
                      {a.approvalStatus !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleArtistApproval(a._id, 'rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 text-xs font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: 'artist', id: a._id, label: a.displayName })}
                        title="Delete Artist"
                        className="inline-flex items-center justify-center p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {artists.length === 0 && (
                <div className="col-span-full p-10 rounded-2xl bg-[#141316] border border-white/10 text-center text-xs text-zinc-500">
                  No artists match the selected filter/search.
                </div>
              )}
            </div>
          </div>
        )}

        {/* WELCOME BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {['all', 'pending', 'quotation_sent', 'confirmed', 'operations_assigned', 'completed', 'cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBookingFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
                      bookingFilter === st ? 'bg-[#C65D32] text-white' : 'bg-[#141316] text-zinc-400 border border-white/10'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 h-10 rounded-xl bg-[#141316] border border-white/10">
                  <Search className="w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadAll()}
                    placeholder="Search booking ID, customer..."
                    className="bg-transparent text-xs outline-none w-48"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'namastey-welcome-bookings.csv',
                      ['BookingID', 'Customer', 'Mobile', 'Package', 'FromCity', 'ToCity', 'TotalAmount', 'Status'],
                      bookings.map((b) => [
                        b.bookingId, b.customerName, b.customerMobile, b.package?.name,
                        b.fromCity, b.toCity, b.totalAmount, b.status,
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 h-10 rounded-xl bg-[#141316] border border-white/10 hover:border-white/25 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            <div className="bg-[#141316] border border-white/10 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-zinc-400 uppercase font-mono">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Package &amp; Theme</th>
                    <th className="p-4">Route &amp; Schedule</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-white/[0.02]">
                      <td className="p-4 font-mono text-[#F08A5D]">{b.bookingId}</td>
                      <td className="p-4">
                        <p className="font-semibold">{b.customerName}</p>
                        <p className="text-zinc-400">{b.customerMobile}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-medium">{b.package?.name}</p>
                        {b.culturalTheme?.name && (
                          <p className="text-[11px] text-zinc-400">{b.culturalTheme.name}</p>
                        )}
                      </td>
                      <td className="p-4 text-zinc-300">
                        <p>{b.fromCity} → {b.toCity}</p>
                        <p className="text-[11px] text-zinc-500">
                          {b.scheduledDate ? new Date(b.scheduledDate).toLocaleDateString() : ''} {b.scheduledTime || ''}
                        </p>
                      </td>
                      <td className="p-4 font-mono font-bold">₹{b.totalAmount}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-semibold uppercase">
                          {String(b.status || '').replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(b)}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold cursor-pointer"
                          >
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                type: 'booking',
                                id: b._id,
                                label: `${b.bookingId} (${b.customerName})`,
                              })
                            }
                            title="Delete Booking"
                            className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center text-zinc-500">No welcome bookings found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ARTIST SHOWS & TICKET PASSES TAB */}
        {activeTab === 'shows' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {['all', 'confirmed', 'completed', 'cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setShowFilter(st)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
                      showFilter === st ? 'bg-[#C65D32] text-white' : 'bg-[#141316] text-zinc-400 border border-white/10'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <span className="h-5 w-px bg-white/10 mx-1 hidden sm:inline-block" />
                {[
                  { id: 'all', label: 'All Types' },
                  { id: 'function', label: 'Function Shows' },
                  { id: 'pass', label: 'Live Passes' },
                ].map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setShowKindFilter(k.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                      showKindFilter === k.id ? 'bg-white text-black font-semibold' : 'bg-[#141316] text-zinc-400 border border-white/10'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 h-10 rounded-xl bg-[#141316] border border-white/10">
                  <Search className="w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={showSearch}
                    onChange={(e) => setShowSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadAll()}
                    placeholder="Search code, artist, city..."
                    className="bg-transparent text-xs outline-none w-44"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'namastey-shows.csv',
                      ['Code', 'Artist', 'EventType', 'City', 'Date', 'Customer', 'Mobile', 'Total', 'PaymentStatus', 'Status'],
                      filteredShows.map((s) => [
                        s.bookingCode, s.artistName, s.eventType, s.city, s.eventDate,
                        s.customerName, s.customerMobile, s.totalAmount, s.paymentStatus, s.status,
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 h-10 rounded-xl bg-[#141316] border border-white/10 hover:border-white/25 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            <div className="bg-[#141316] border border-white/10 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-zinc-400 uppercase font-mono">
                  <tr>
                    <th className="p-4">Code &amp; Type</th>
                    <th className="p-4">Artist</th>
                    <th className="p-4">Event</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredShows.map((s) => {
                    const isPass = String(s.eventType || '').toLowerCase().includes('live show pass');
                    return (
                      <tr key={s._id} className="hover:bg-white/[0.02]">
                        <td className="p-4">
                          <span className="font-mono text-cyan-400 block">{s.bookingCode}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400 mt-0.5">
                            {isPass ? <Ticket className="w-3 h-3 text-purple-400" /> : <CalendarCheck className="w-3 h-3 text-[#F08A5D]" />}
                            {isPass ? 'Ticket Pass' : 'Function Show'}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-semibold">{s.artistName}</p>
                          <p className="text-zinc-400 capitalize">{s.category}</p>
                        </td>
                        <td className="p-4">
                          <p>{s.eventType}</p>
                          <p className="text-zinc-400">{s.venue}, {s.city} • {s.eventDate}</p>
                        </td>
                        <td className="p-4">
                          <p>{s.customerName}</p>
                          <p className="text-zinc-400">{s.customerMobile}</p>
                        </td>
                        <td className="p-4 font-mono">
                          <p className="font-bold">₹{s.totalAmount}</p>
                          <p className={`text-[10px] uppercase ${s.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {s.paymentMethod} • {s.paymentStatus}
                          </p>
                          <p className="text-[10px] text-zinc-500">{s.transactionId}</p>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            s.status === 'completed'
                              ? 'bg-blue-500/15 text-blue-300'
                              : s.status === 'confirmed'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-red-500/15 text-red-400'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedShow(s)}
                              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                            >
                              Manage
                            </button>
                            {s.status === 'confirmed' && (
                              <button
                                type="button"
                                onClick={() => handleShowStatus(s._id, 'completed')}
                                className="px-2.5 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 text-xs font-semibold cursor-pointer"
                              >
                                Complete
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'show',
                                  id: s._id,
                                  label: `${s.bookingCode} (${s.artistName})`,
                                })
                              }
                              title="Delete Show Booking"
                              className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredShows.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center text-zinc-500">No artist show bookings match this filter.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {['all', 'customer', 'artist', 'admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setUserRoleFilter(r)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer ${
                      userRoleFilter === r ? 'bg-[#C65D32] text-white' : 'bg-[#141316] text-zinc-400 border border-white/10'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 h-10 rounded-xl bg-[#141316] border border-white/10">
                  <Search className="w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadAll()}
                    placeholder="Search name, email, mobile..."
                    className="bg-transparent text-xs outline-none w-48"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'namastey-users.csv',
                      ['ID', 'Name', 'Email', 'Mobile', 'OTPVerified', 'Role', 'Active'],
                      users.map((u) => [
                        u._id, u.name, u.email, u.mobile, Boolean(u.isMobileVerified), u.role, u.isActive,
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 h-10 rounded-xl bg-[#141316] border border-white/10 hover:border-white/25 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            <div className="bg-[#141316] border border-white/10 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-zinc-400 uppercase font-mono">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Mobile &amp; OTP</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-white/[0.02]">
                      <td className="p-4 font-semibold">
                        <div className="flex items-center gap-2.5">
                          {u.profilePhoto?.url ? (
                            <img src={u.profilePhoto.url} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[11px] font-bold">
                              {String(u.name || 'U').slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <span>{u.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-zinc-300">{u.email}</td>
                      <td className="p-4 font-mono">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3 h-3 text-zinc-500" />
                            {u.mobile}
                          </span>
                          {u.isMobileVerified && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold">
                              Verified
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        {adminUser?._id !== u._id && u.role !== 'super_admin' ? (
                          <select
                            value={u.role}
                            onChange={(e) => handleUserRoleChange(u._id, e.target.value as any)}
                            className="h-8 px-2 rounded-lg bg-black/50 border border-white/10 uppercase font-mono text-[11px] text-zinc-200 outline-none"
                          >
                            <option value="customer">customer</option>
                            <option value="artist">artist</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span className="uppercase font-mono text-[11px] text-[#F08A5D]">{u.role}</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          u.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                        }`}>
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUserToggle(u._id, u.isActive)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          {adminUser?._id !== u._id && (
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'user',
                                  id: u._id,
                                  label: `${u.name} (${u.email})`,
                                })
                              }
                              title="Delete User"
                              className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-zinc-500">No users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATALOG & HUBS TAB */}
        {activeTab === 'catalog' && (
          <CatalogPlatformView catalog={catalog} categoryCounts={stats?.categoryCounts} />
        )}
      </main>

      <BookingActionModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onUpdated={() => {
          showToast('Booking updated');
          loadAll();
        }}
      />

      <ShowDetailModal
        show={selectedShow}
        onClose={() => setSelectedShow(null)}
        onUpdated={() => {
          showToast('Show booking updated');
          loadAll();
        }}
        onDelete={(s) =>
          setDeleteTarget({
            type: 'show',
            id: s._id,
            label: `${s.bookingCode} (${s.artistName})`,
          })
        }
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141316] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white capitalize">Delete {deleteTarget.type}?</h3>
                <p className="text-xs text-zinc-400">This action permanently removes the record from the database.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200 font-medium break-words">
              {deleteTarget.label}
            </div>

            {actionError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2.5 rounded-lg">
                {actionError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setDeleteTarget(null);
                  setActionError('');
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
