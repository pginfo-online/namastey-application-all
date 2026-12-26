import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Heart, MapPin, Search, Sparkles, Star, Trash2, X } from 'lucide-react';
import { apiService, type LiveArtistItem } from '../services/api';
import {
  extractSixDigitOtp,
  normalizeIndianMobile,
  validateEmail,
  validateIndianMobile,
  validateName,
  validatePassword,
} from '../utils/validation';
import {
  AI_PROMPTS,
  type UpcomingWelcome,
  type WelcomeCategory,
} from '../data/namasteyData';

/* ==================== AUTH MODAL ==================== */
export const AuthModal: React.FC<{
  open: boolean;
  user: any;
  onClose: () => void;
  onAuthSuccess: (user: any, token: string) => void;
  onLogout: () => void;
}> = ({ open, user, onClose, onAuthSuccess, onLogout }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const lastAutoOtpRef = React.useRef('');
  const otpInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!open) {
      setPassword('');
      setOtp('');
      setError('');
      setInfo('');
      lastAutoOtpRef.current = '';
      return;
    }
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // WebOTP API (auto-reads incoming SMS OTP on supported mobile browsers) + autoFocus
  React.useEffect(() => {
    if (!open || !otpSent || (mode === 'register' && otpVerified)) return;
    setTimeout(() => otpInputRef.current?.focus(), 100);
    if (!('OTPCredential' in window) || !navigator.credentials?.get) return;
    const ac = new AbortController();
    (navigator.credentials as any)
      .get({ otp: { transport: ['sms'] }, signal: ac.signal })
      .then((cred: any) => {
        if (cred?.code) {
          setOtp(extractSixDigitOtp(cred.code));
        }
      })
      .catch(() => {});
    return () => ac.abort();
  }, [open, otpSent, mode, otpVerified]);

  React.useEffect(() => {
    if (!open || !otpSent || otp.length !== 6 || otp === lastAutoOtpRef.current) return;
    if (mode === 'register' && !otpVerified && !otpLoading && validateIndianMobile(mobile)) {
      lastAutoOtpRef.current = otp;
      setOtpLoading(true);
      setError('');
      apiService
        .verifyOtp({ mobile: mobile.trim(), otp, purpose: 'register' })
        .then(() => {
          setOtpVerified(true);
          setInfo('Mobile number verified successfully!');
        })
        .catch((err: any) => {
          lastAutoOtpRef.current = '';
          setError(err.message || 'Invalid OTP.');
        })
        .finally(() => setOtpLoading(false));
    } else if (
      mode === 'login' &&
      loginMethod === 'otp' &&
      !loading &&
      validateIndianMobile(mobile)
    ) {
      lastAutoOtpRef.current = otp;
      setLoading(true);
      setError('');
      apiService
        .loginWithOtp({ mobile: mobile.trim(), otp })
        .then((res) => {
          onAuthSuccess(res.data.user, res.data.token);
          onClose();
        })
        .catch((err: any) => {
          lastAutoOtpRef.current = '';
          setError(err.message || 'OTP login failed.');
        })
        .finally(() => setLoading(false));
    }
  }, [open, otp, otpSent, otpVerified, otpLoading, loading, mode, loginMethod, mobile]);

  if (!open) return null;

  const isValidMobile = validateIndianMobile(mobile);

  const handleSendOtp = async (purpose: 'register' | 'login') => {
    setError('');
    setInfo('');
    if (!isValidMobile) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setOtpLoading(true);
    try {
      const res = await apiService.sendOtp({ mobile: mobile.trim(), purpose });
      setOtpSent(true);
      setOtpVerified(false);
      lastAutoOtpRef.current = '';
      setCooldown(30);
      setDevOtpHint(res.data?.devOtp || '');
      setInfo(`OTP sent to +91 ${mobile.trim()}. Valid for 5 minutes.`);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyRegisterOtp = async () => {
    setError('');
    setInfo('');
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter the 6-digit SMS OTP.');
      return;
    }
    setOtpLoading(true);
    try {
      await apiService.verifyOtp({ mobile: mobile.trim(), otp: otp.trim(), purpose: 'register' });
      setOtpVerified(true);
      setInfo('Mobile number verified successfully!');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'login' && loginMethod === 'otp') {
      if (!isValidMobile) {
        setError('Enter a valid 10-digit mobile number.');
        return;
      }
      if (!/^\d{6}$/.test(otp.trim())) {
        setError('Enter the 6-digit SMS OTP.');
        return;
      }
      setLoading(true);
      try {
        const res = await apiService.loginWithOtp({ mobile: mobile.trim(), otp: otp.trim() });
        onAuthSuccess(res.data.user, res.data.token);
        onClose();
      } catch (err: any) {
        setError(err.message || 'OTP login failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'register' && !otpVerified) {
      setError('Please verify your mobile number with SMS OTP before creating an account.');
      return;
    }

    if (mode === 'register' && !validateName(name)) {
      setError('Name must be between 2 and 50 characters.');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await apiService.login({ email: email.trim().toLowerCase(), password })
          : await apiService.register({ name: name.trim(), email: email.trim().toLowerCase(), mobile: mobile.trim(), password });
      setPassword('');
      onAuthSuccess(res.data.user, res.data.token);
      onClose();
    } catch (err: any) {
      const msg = err.message || 'Authentication failed.';
      if (mode === 'register' && /otp|verified|expired/i.test(msg)) {
        setOtpVerified(false);
        setOtp('');
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError('');
    setInfo('');
    setOtp('');
    setOtpSent(false);
    setOtpVerified(false);
    setDevOtpHint('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-3xl font-medium">
            {user ? 'Your Account' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="p-4 bg-[#11100F] border border-[#C9B99A]/15 space-y-1">
              <p className="text-lg font-medium">{user.name}</p>
              <p className="text-xs font-mono text-[#C9B99A]">{user.email}</p>
              <div className="flex items-center gap-2">
                <p className="text-xs font-mono text-[#C9B99A]">{user.mobile}</p>
                {user.isMobileVerified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#10B981]/15 border border-[#10B981]/40 text-[10px] font-mono text-[#10B981]">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-3 border border-[#EF4444]/40 text-[#EF4444] text-xs uppercase tracking-[0.2em] hover:bg-[#EF4444]/10 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'login' && (
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#11100F] border border-[#C9B99A]/20">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('password');
                    setError('');
                    setInfo('');
                  }}
                  className={`py-2 text-[11px] font-mono uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                    loginMethod === 'password' ? 'bg-[#C65D32] text-white' : 'text-[#C9B99A] hover:text-[#F2E9D8]'
                  }`}
                >
                  Email &amp; Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('otp');
                    setError('');
                    setInfo('');
                  }}
                  className={`py-2 text-[11px] font-mono uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                    loginMethod === 'otp' ? 'bg-[#C65D32] text-white' : 'text-[#C9B99A] hover:text-[#F2E9D8]'
                  }`}
                >
                  Mobile SMS OTP
                </button>
              </div>
            )}

            {mode === 'register' && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm"
              />
            )}

            {(mode === 'register' || (mode === 'login' && loginMethod === 'otp')) && (
              <div className="space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="tel"
                    name="tel"
                    autoComplete="tel"
                    placeholder="Mobile (10 digits)"
                    value={mobile}
                    maxLength={16}
                    disabled={mode === 'register' && otpVerified}
                    onChange={(e) => {
                      setMobile(normalizeIndianMobile(e.target.value));
                      setOtpVerified(false);
                      lastAutoOtpRef.current = '';
                    }}
                    required
                    className="flex-1 h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm disabled:opacity-60"
                  />
                  {!(mode === 'register' && otpVerified) && (
                    <button
                      type="button"
                      disabled={otpLoading || cooldown > 0 || !isValidMobile}
                      onClick={() => handleSendOtp(mode === 'register' ? 'register' : 'login')}
                      className="px-3.5 h-11 bg-[#181614] border border-[#C65D32] text-[#F2E9D8] hover:bg-[#C65D32] text-[11px] font-mono uppercase tracking-[0.12em] disabled:opacity-50 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      {otpLoading
                        ? 'Sending...'
                        : cooldown > 0
                        ? `Resend (${cooldown}s)`
                        : otpSent
                        ? 'Resend OTP'
                        : 'Send OTP'}
                    </button>
                  )}
                </div>

                {otpSent && !(mode === 'register' && otpVerified) && (
                  <div className="flex gap-2">
                    <input
                      ref={otpInputRef}
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      autoFocus
                      placeholder="Enter 6-digit SMS OTP"
                      value={otp}
                      onChange={(e) => setOtp(extractSixDigitOtp(e.target.value))}
                      className="flex-1 h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm font-mono tracking-[0.25em]"
                    />
                    {mode === 'register' && (
                      <button
                        type="button"
                        disabled={otpLoading || otp.length !== 6}
                        onClick={handleVerifyRegisterOtp}
                        className="px-4 h-11 bg-[#C65D32] hover:bg-[#A7472D] text-white text-[11px] font-mono uppercase tracking-[0.12em] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        Verify OTP
                      </button>
                    )}
                  </div>
                )}

                {otpVerified && mode === 'register' && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-[#10B981]/10 border border-[#10B981]/35 text-xs text-[#10B981]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Mobile +91 {mobile} verified via SMS OTP</span>
                  </div>
                )}

                {devOtpHint && (
                  <p className="text-[11px] font-mono text-[#C9B99A] bg-[#11100F] border border-[#C9B99A]/20 px-2.5 py-1.5">
                    Dev Mode OTP: <span className="text-[#C65D32] font-bold">{devOtpHint}</span>
                  </p>
                )}
              </div>
            )}

            {(mode === 'register' || (mode === 'login' && loginMethod === 'password')) && (
              <>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm"
                />
              </>
            )}

            {info && <p className="text-xs text-[#10B981]">{info}</p>}
            {error && <p className="text-xs text-[#EF4444]">{error}</p>}

            <button
              type="submit"
              disabled={loading || otpLoading}
              className="w-full py-3 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? loginMethod === 'otp'
                  ? 'Verify OTP & Sign In'
                  : 'Sign In'
                : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              className="w-full text-xs text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer"
            >
              {mode === 'login' ? 'New to Namastey? Create an account' : 'Already have an account? Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ==================== CATEGORY DETAIL MODAL ==================== */
export const CategoryDetailModal: React.FC<{
  category: WelcomeCategory | null;
  liveArtists: LiveArtistItem[];
  isWishlisted?: (id: string) => boolean;
  onToggleWishlist?: (artist: LiveArtistItem) => void;
  onClose: () => void;
  onViewArtist: (artist: LiveArtistItem) => void;
  onBookWelcome: (note: string) => void;
  onBookShow: (artist: LiveArtistItem) => void;
  onAttendShow?: (artist: LiveArtistItem) => void;
}> = ({
  category,
  liveArtists,
  isWishlisted,
  onToggleWishlist,
  onClose,
  onViewArtist,
  onBookWelcome,
  onBookShow,
  onAttendShow,
}) => {
  if (!category) return null;
  const combined = [
    ...liveArtists.filter((a) => a.categoryId === category.id),
    ...category.artists,
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C65D32]">
              {category.subtitle}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-medium">{category.title} Welcomes</h3>
            <p className="text-sm text-[#F2E9D8]/70 mt-1">{category.tagline}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {category.welcomeUseCases.map((uc) => (
            <span key={uc} className="px-3 py-1 bg-[#11100F] border border-[#C9B99A]/20 text-xs font-mono">
              {uc}
            </span>
          ))}
        </div>

        <div className="space-y-4">
          {combined.map((artist) => (
            <div
              key={artist.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-[#11100F] border border-[#C9B99A]/15"
            >
              <img
                src={artist.image || artist.avatar}
                alt={artist.name}
                className="w-20 h-20 object-cover border border-[#C9B99A]/20 shrink-0"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-display text-2xl font-medium">{artist.name}</h4>
                  {artist.isLiveBackend && (
                    <span className="px-2 py-0.5 bg-[#C65D32]/20 border border-[#C65D32] font-mono text-[10px] uppercase">
                      Live Artist
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#C65D32]">{artist.specialty}</p>
                <p className="text-xs text-[#C9B99A] mt-1">
                  ★ {artist.rating.toFixed(1)} • {artist.city} • {artist.experience}
                </p>
                <p className="text-xs text-[#F2E9D8]/70 mt-2">{artist.bio}</p>
              </div>
              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-semibold">{artist.price}</span>
                  {onToggleWishlist && (
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(artist)}
                      aria-label={isWishlisted?.(artist.id) ? 'Remove from wishlist' : 'Save to wishlist'}
                      className="p-1.5 border border-[#C9B99A]/25 hover:border-[#C65D32] cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isWishlisted?.(artist.id) ? 'fill-[#C65D32] text-[#C65D32]' : 'text-[#C9B99A]'
                        }`}
                      />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap sm:flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewArtist(artist);
                    }}
                    className="px-4 py-2 bg-[#181614] border border-[#C9B99A]/35 hover:border-[#C65D32] text-[11px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
                  >
                    View Profile
                  </button>
                  {onAttendShow && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onAttendShow(artist);
                      }}
                      className="px-4 py-2 bg-[#1C1B20] border border-[#C9B99A]/35 hover:border-[#C65D32] text-[11px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
                    >
                      Attend Show
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBookShow(artist);
                    }}
                    className="px-4 py-2 bg-[#C65D32] hover:bg-[#A7472D] text-[11px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
                  >
                    Book Show
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBookWelcome(`Category: ${category.title} | Artist: ${artist.name}`);
                    }}
                    className="px-4 py-2 border border-[#C9B99A]/35 hover:border-[#C65D32] text-[11px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
                  >
                    Book Welcome
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ==================== HOST DETAIL MODAL ==================== */
export const HostDetailModal: React.FC<{
  host: LiveArtistItem | null;
  onClose: () => void;
  onBookWelcome: (note: string) => void;
  onBookShow: (artist: LiveArtistItem) => void;
}> = ({ host, onClose, onBookWelcome, onBookShow }) => {
  if (!host) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32]">
            Verified Host &amp; Artist
          </span>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <img
            src={host.avatar}
            alt={host.name}
            className="w-20 h-20 object-cover border border-[#C9B99A]/25"
          />
          <div>
            <h3 className="font-display text-3xl font-medium">{host.name}</h3>
            <p className="text-xs text-[#C65D32] font-medium">{host.role}</p>
            <p className="text-xs font-mono text-[#C9B99A] mt-1 inline-flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-[#C65D32] fill-[#C65D32]" />
              {host.rating.toFixed(1)} • {host.city}
            </p>
          </div>
        </div>

        <p className="text-sm text-[#F2E9D8]/80 leading-relaxed">{host.bio}</p>

        <div className="flex flex-wrap gap-2 mt-4">
          {host.specialties.map((sp) => (
            <span key={sp} className="px-3 py-1 bg-[#11100F] border border-[#C9B99A]/20 text-xs">
              {sp}
            </span>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-[#C9B99A]/15 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase text-[#C9B99A]">Starting at</p>
            <p className="font-mono text-xl font-semibold">{host.priceLabel}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookShow(host);
              }}
              className="px-4 py-2.5 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
            >
              Book Show
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookWelcome(`Requested Host/Artist: ${host.name} (${host.role})`);
              }}
              className="px-4 py-2.5 border border-[#C9B99A]/35 hover:border-[#C65D32] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
            >
              Book Welcome
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== WELCOME DETAIL MODAL ==================== */
export const WelcomeDetailModal: React.FC<{
  welcome: UpcomingWelcome | null;
  onClose: () => void;
  onBookWelcome: (note: string) => void;
}> = ({ welcome, onClose, onBookWelcome }) => {
  if (!welcome) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32]">
            {welcome.category}
          </span>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <img src={welcome.image} alt={welcome.title} className="w-full h-52 object-cover mb-4 border border-[#C9B99A]/15" />
        <h3 className="font-display text-3xl font-medium">{welcome.title}</h3>
        <p className="text-xs font-mono text-[#C9B99A] mt-1 inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#C65D32]" />
          {welcome.location} • {welcome.timeLabel}
        </p>

        <p className="text-sm text-[#F2E9D8]/80 mt-3 leading-relaxed">{welcome.description}</p>

        <div className="mt-4 space-y-2">
          {welcome.highlights.map((h) => (
            <div key={h} className="flex items-center gap-2 text-xs text-[#F2E9D8]/90">
              <CheckCircle2 className="w-4 h-4 text-[#C65D32] shrink-0" />
              <span>{h}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-[#C9B99A]/15 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase text-[#C9B99A]">Package Price</p>
            <p className="font-mono text-xl font-semibold">{welcome.price}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookWelcome(`Experience: ${welcome.title}`);
            }}
            className="px-5 py-2.5 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
          >
            Book a Welcome
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== AI WELCOME FINDER MODAL ==================== */
export const AiFinderModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onBookRecommendation: (note: string) => void;
}> = ({ open, onClose, onBookRecommendation }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(AI_PROMPTS[0].recommendation);

  const runSearch = (text?: string) => {
    const q = (text ?? query).trim().toLowerCase();
    if (!q) return setResult(AI_PROMPTS[0].recommendation);
    if (q.includes('corporate') || q.includes('emcee') || q.includes('band')) {
      setResult(AI_PROMPTS[2].recommendation);
    } else if (q.includes('dj') || q.includes('party') || q.includes('rooftop')) {
      setResult(AI_PROMPTS[1].recommendation);
    } else {
      setResult({
        title: 'Custom Live Welcome Experience',
        hostName: 'Aarav Mehta',
        estimatedPrice: '₹16,500',
        summary: `Tailored welcome for "${text ?? query}" with verified live artist, traditional greeting, and dedicated host.`,
      });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Transparent click-away backdrop */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px]"
          />

          {/* Floating Popup Anchored Above Bottom-Right Ask AI Button */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'bottom right' }}
            className="fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-[430px] max-h-[calc(100vh-7rem)] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/30 rounded-sm shadow-2xl p-5 text-[#F2E9D8]"
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className="inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C65D32]" />
                <h3 className="font-display text-2xl font-medium">AI Welcome Finder</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Welcome Finder"
                className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#C9B99A] mb-3.5">
              Describe your guest arrival, wedding, or corporate event to get a curated welcome lineup.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                placeholder="e.g. Airport VIP welcome with Sufi singer..."
                className="flex-1 h-10 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-xs sm:text-sm outline-none focus:border-[#C65D32]"
              />
              <button
                type="button"
                onClick={() => runSearch()}
                className="px-3.5 bg-[#C65D32] hover:bg-[#A7472D] text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer shrink-0"
              >
                Ask AI
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {AI_PROMPTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setQuery(p.prompt);
                    runSearch(p.prompt);
                  }}
                  className="px-2.5 py-1 bg-[#11100F] border border-[#C9B99A]/20 hover:border-[#C65D32] text-[11px] text-[#C9B99A] text-left cursor-pointer"
                >
                  {p.prompt}
                </button>
              ))}
            </div>

            <div className="mt-4 p-4 bg-[#11100F] border border-[#C65D32]/50">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C65D32]">
                Recommended Welcome
              </p>
              <h4 className="font-display text-xl font-medium mt-1">{result.title}</h4>
              <p className="font-mono text-[11px] text-[#C9B99A] mt-0.5">
                Host: {result.hostName} • {result.estimatedPrice}
              </p>
              <p className="text-xs text-[#F2E9D8]/75 mt-2">{result.summary}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookRecommendation(`AI Curated: ${result.title} with ${result.hostName}`);
                }}
                className="mt-3.5 w-full py-2.5 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer"
              >
                Book This Welcome
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

/* ==================== SEARCH MODAL ==================== */
export const SearchModal: React.FC<{
  open: boolean;
  hosts: LiveArtistItem[];
  categories: WelcomeCategory[];
  onClose: () => void;
  onSelectHost: (h: LiveArtistItem) => void;
  onSelectCategory: (c: WelcomeCategory) => void;
}> = ({ open, hosts, categories, onClose, onSelectHost, onSelectCategory }) => {
  const [q, setQ] = useState('');
  if (!open) return null;

  const term = q.trim().toLowerCase();
  const matchedHosts = hosts.filter(
    (h) =>
      !term ||
      h.name.toLowerCase().includes(term) ||
      h.role.toLowerCase().includes(term) ||
      h.city.toLowerCase().includes(term)
  );
  const matchedCats = categories.filter(
    (c) => !term || c.title.toLowerCase().includes(term) || c.subtitle.toLowerCase().includes(term)
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[82vh] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-3xl font-medium">Search Namastey</h3>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-3 h-11 bg-[#11100F] border border-[#C9B99A]/25 mb-5">
          <Search className="w-4 h-4 text-[#C9B99A]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search singers, DJs, cities, categories..."
            autoFocus
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>

        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
          Hosts &amp; Live Artists
        </p>
        <div className="space-y-2 mb-5">
          {matchedHosts.length === 0 ? (
            <p className="text-xs text-[#C9B99A]/75 p-3 bg-[#11100F] border border-[#C9B99A]/15">
              No matching hosts or live artists found.
            </p>
          ) : (
            matchedHosts.slice(0, 6).map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectHost(h);
                }}
                className="w-full flex items-center gap-3 p-2.5 bg-[#11100F] border border-[#C9B99A]/15 hover:border-[#C65D32] text-left cursor-pointer"
              >
                <img src={h.avatar} alt={h.name} className="w-10 h-10 object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{h.name}</p>
                  <p className="text-xs text-[#C9B99A]">{h.role} • {h.city}</p>
                </div>
                <span className="font-mono text-xs text-[#C65D32]">{h.priceLabel}</span>
              </button>
            ))
          )}
        </div>

        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
          Categories
        </p>
        <div className="flex flex-wrap gap-2">
          {matchedCats.length === 0 ? (
            <p className="text-xs text-[#C9B99A]/75">No matching categories found.</p>
          ) : (
            matchedCats.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectCategory(c);
                }}
                className="px-3 py-1.5 bg-[#11100F] border border-[#C9B99A]/20 hover:border-[#C65D32] text-xs cursor-pointer"
              >
                {c.title}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== MY BOOKINGS MODAL ==================== */
export const MyBookingsModal: React.FC<{
  open: boolean;
  user: any;
  bookings: any[];
  shows?: any[];
  onClose: () => void;
  onRefresh: () => void;
  onRequireAuth: () => void;
}> = ({ open, user, bookings, shows = [], onClose, onRefresh, onRequireAuth }) => {
  const [tab, setTab] = useState<'welcomes' | 'shows'>('welcomes');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  React.useEffect(() => {
    if (!open) {
      setActionError('');
      return;
    }
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCancelBooking = async (id: string) => {
    if (!id || cancellingId) return;
    setActionError('');
    setCancellingId(id);
    try {
      await apiService.cancelBooking(id, 'Cancelled from website');
      onRefresh();
    } catch (err: any) {
      setActionError(err?.message || 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const handleCancelShow = async (id: string) => {
    if (!id || cancellingId) return;
    setActionError('');
    setCancellingId(id);
    try {
      await apiService.cancelShow(id);
      onRefresh();
    } catch (err: any) {
      setActionError(err?.message || 'Unable to cancel show.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-3xl font-medium">My Bookings &amp; Shows</h3>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {user && (
          <div className="flex gap-2 mb-5 border-b border-[#C9B99A]/15 pb-3">
            <button
              type="button"
              onClick={() => setTab('welcomes')}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-[0.16em] border cursor-pointer transition-colors ${
                tab === 'welcomes'
                  ? 'bg-[#C65D32] border-[#C65D32] text-white'
                  : 'bg-[#11100F] border-[#C9B99A]/20 text-[#C9B99A] hover:text-[#F2E9D8]'
              }`}
            >
              Welcome Bookings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('shows')}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-[0.16em] border cursor-pointer transition-colors ${
                tab === 'shows'
                  ? 'bg-[#C65D32] border-[#C65D32] text-white'
                  : 'bg-[#11100F] border-[#C9B99A]/20 text-[#C9B99A] hover:text-[#F2E9D8]'
              }`}
            >
              Shows &amp; Tickets ({shows.length})
            </button>
          </div>
        )}

        {actionError && (
          <p className="mb-3 px-3 py-2 bg-[#EF4444]/10 border border-[#EF4444]/35 text-xs text-[#EF4444]">
            {actionError}
          </p>
        )}

        {!user ? (
          <div className="p-6 bg-[#11100F] border border-[#C9B99A]/15 text-center space-y-4">
            <p className="text-sm text-[#C9B99A]">Sign in to view and manage your welcome bookings &amp; shows.</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequireAuth();
              }}
              className="px-6 py-2.5 bg-[#C65D32] text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer"
            >
              Sign In
            </button>
          </div>
        ) : tab === 'welcomes' ? (
          bookings.length === 0 ? (
            <div className="p-6 bg-[#11100F] border border-[#C9B99A]/15 text-center text-sm text-[#C9B99A]">
              No welcome bookings yet. Use Book a Welcome to schedule your first arrival!
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b._id || b.id} className="p-4 bg-[#11100F] border border-[#C9B99A]/20">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#C65D32]">{b.bookingId}</span>
                    <span className="px-2 py-0.5 border border-[#C9B99A]/25 font-mono text-[10px] uppercase">
                      {b.status}
                    </span>
                  </div>
                  <p className="font-display text-2xl mt-1">{b.package?.name || 'Welcome Package'}</p>
                  <p className="text-xs text-[#C9B99A] mt-0.5">
                    {b.fromCity} ({b.fromArea}) → {b.toCity} ({b.toArea})
                  </p>
                  <div className="mt-3 pt-3 border-t border-[#C9B99A]/10 flex items-center justify-between">
                    <span className="font-mono text-sm">₹{b.totalAmount}</span>
                    {b.status !== 'cancelled' && b.status !== 'completed' && (
                      <button
                        type="button"
                        disabled={cancellingId === (b._id || b.id)}
                        onClick={() => handleCancelBooking(b._id || b.id)}
                        className="text-xs text-[#EF4444] hover:underline cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === (b._id || b.id) ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : shows.length === 0 ? (
          <div className="p-6 bg-[#11100F] border border-[#C9B99A]/15 text-center text-sm text-[#C9B99A]">
            No show bookings or ticket passes yet. Explore artists to attend a live show or arrange one for your function!
          </div>
        ) : (
          <div className="space-y-3">
            {shows.map((s) => (
              <div key={s._id || s.id} className="p-4 bg-[#11100F] border border-[#C9B99A]/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#C65D32]">
                    {s.bookingCode || s.showId || s.bookingId || 'SHOW'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#C65D32]/15 border border-[#C65D32]/40 font-mono text-[10px] uppercase text-[#C65D32]">
                      {s.bookingKind === 'attend_show' || /live show pass/i.test(s.eventType || '')
                        ? 'Ticket Pass'
                        : 'Function Show'}
                    </span>
                    <span className="px-2 py-0.5 border border-[#C9B99A]/25 font-mono text-[10px] uppercase">
                      {s.status}
                    </span>
                  </div>
                </div>
                <p className="font-display text-2xl mt-1">
                  {s.artistName || 'Live Artist'} • {s.eventType || 'Live Show'}
                </p>
                <p className="text-xs text-[#C9B99A] mt-0.5">
                  {s.city} • {s.venue || 'Venue'} • {s.eventDate} at {s.eventTime}
                </p>
                <div className="mt-3 pt-3 border-t border-[#C9B99A]/10 flex items-center justify-between">
                  <span className="font-mono text-sm">
                    ₹{s.totalAmount} {s.paymentStatus ? `(${s.paymentStatus})` : ''}
                  </span>
                  {s.status !== 'cancelled' && s.status !== 'completed' && (
                    <button
                      type="button"
                      disabled={cancellingId === (s._id || s.id)}
                      onClick={() => handleCancelShow(s._id || s.id)}
                      className="text-xs text-[#EF4444] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === (s._id || s.id) ? 'Cancelling...' : 'Cancel Show'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== WISHLIST MODAL ==================== */
export const WishlistModal: React.FC<{
  open: boolean;
  items: LiveArtistItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onViewArtist: (artist: LiveArtistItem) => void;
  onBookShow: (artist: LiveArtistItem) => void;
}> = ({ open, items, onClose, onRemove, onViewArtist, onBookShow }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-[#F2E9D8]">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C65D32]">
              Saved Performers
            </p>
            <h3 className="font-display text-3xl font-medium">Wish Booking List ({items.length})</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#C9B99A] hover:text-[#F2E9D8] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="p-8 bg-[#11100F] border border-[#C9B99A]/15 text-center space-y-2">
            <Heart className="w-8 h-8 text-[#C65D32]/60 mx-auto" />
            <p className="font-display text-xl">Your Wish Booking List is empty</p>
            <p className="text-xs text-[#C9B99A]">
              Tap the heart icon on any artist profile or category card to save them for later.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((artist) => (
              <div
                key={artist.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-[#11100F] border border-[#C9B99A]/20"
              >
                <img
                  src={artist.image || artist.avatar}
                  alt={artist.name}
                  className="w-16 h-16 object-cover border border-[#C9B99A]/20 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-display text-2xl font-medium truncate">{artist.name}</h4>
                  <p className="text-xs text-[#C65D32] truncate">{artist.specialty}</p>
                  <p className="text-xs text-[#C9B99A] mt-0.5">
                    ★ {artist.rating.toFixed(1)} • {artist.city} • {artist.price}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewArtist(artist);
                    }}
                    className="px-3 py-2 bg-[#181614] border border-[#C9B99A]/30 hover:border-[#C65D32] text-[10px] font-mono uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBookShow(artist);
                    }}
                    className="px-3 py-2 bg-[#C65D32] hover:bg-[#A7472D] text-[10px] font-mono uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Book
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(artist.id)}
                    aria-label={`Remove ${artist.name} from wishlist`}
                    className="p-2 border border-[#C9B99A]/20 hover:border-[#EF4444] text-[#C9B99A] hover:text-[#EF4444] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

