import { sanitizeMediaUrl } from '../utils/validation';

const CONFIGURED_URL = import.meta.env?.VITE_API_URL || 'https://api.namasteyindia.in/api/v1';
const BASE_URL =
  import.meta.env?.DEV &&
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
  CONFIGURED_URL.startsWith('https://api.namasteyindia.in')
    ? '/api/v1'
    : CONFIGURED_URL;
const TOKEN_KEY = 'namastey_web_token';
const REQUEST_TIMEOUT_MS = 25000;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let unauthorizedHandler: (() => void) | null = null;
export const setOnUnauthorized = (handler: (() => void) | null) => {
  unauthorizedHandler = handler;
};

export const getStoredToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });

    const json = await res.json().catch(() => ({}));
    if (res.status === 401 && token && !path.startsWith('/auth/login')) {
      setStoredToken(null);
      unauthorizedHandler?.();
    }
    if (!res.ok || json?.success === false) {
      throw new ApiError(json?.message || `Request failed (${res.status})`, res.status);
    }
    return json;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    if (err?.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your connection and try again.', 408);
    }
    throw new ApiError(err?.message || 'Unable to reach server. Please try again.', 0);
  } finally {
    clearTimeout(timeoutId);
  }
}

export interface LiveArtistItem {
  id: string;
  name: string;
  role: string;
  specialty: string;
  category: string;
  categoryId: string;
  city: string;
  rating: number;
  welcomesHosted: number;
  price: string;
  priceLabel: string;
  experience: string;
  avatar: string;
  image: string;
  bio: string;
  specialties: string[];
  languages?: string[];
  isLiveBackend?: boolean;
}

const CATEGORY_LABEL_MAP: Record<string, string> = {
  singer: 'Singers',
  'music-band': 'Live Bands',
  dj: 'DJs',
  musician: 'Musician',
  comedian: 'Comedian',
  dancer: 'Dancer',
  emcee: 'Emcees',
  celebrity: 'Celebrity',
  'variety-artist': 'Variety Artist',
  speaker: 'Speaker',
  magician: 'Magician',
  devotional: 'Devotional',
};

const mapArtist = (a: any): LiveArtistItem => {
  const basePrice = Number.isFinite(Number(a.basePrice)) ? Number(a.basePrice) : 0;
  const photoUrl = sanitizeMediaUrl(a.photo?.url);
  return {
    id: a._id || a.id,
    name: a.displayName,
    role: a.specialty,
    specialty: a.specialty,
    category: CATEGORY_LABEL_MAP[a.category] || a.category,
    categoryId: a.category,
    city: a.city,
    rating: a.rating ?? 5.0,
    welcomesHosted: a.welcomesHosted ?? 0,
    price: `₹${basePrice}`,
    priceLabel: `From ₹${basePrice}`,
    experience: `${a.experienceYears ?? 1}+ yrs • Verified`,
    avatar: photoUrl,
    image: photoUrl,
  bio: a.bio,
  specialties: a.specialties?.length ? a.specialties : ['Live Welcome', 'Verified Artist'],
  languages: a.languages || ['English', 'Hindi'],
  isLiveBackend: true,
  };
};

export const apiService = {
  // Auth
  sendOtp: (payload: { mobile: string; purpose?: 'register' | 'login' | 'verify_mobile' }) =>
    request<{ data: { mobile: string; purpose: string; expiresInSeconds: number; devOtp?: string } }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyOtp: (payload: { mobile: string; otp: string; purpose?: 'register' | 'login' | 'verify_mobile' }) =>
    request<{ data: { verified: boolean; mobile: string; purpose: string } }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginWithOtp: (payload: { mobile: string; otp: string }) =>
    request<{ data: { user: any; token: string } }>('/auth/login-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload: { name: string; email: string; mobile: string; password: string; otp?: string }) =>
    request<{ data: { user: any; token: string } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ data: { user: any; token: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ data: { user: any } }>('/auth/me'),

  // Static Data
  getCities: () => request<{ data: { cities: any[] } }>('/data/cities'),
  getPackages: () => request<{ data: { packages: any[] } }>('/data/packages'),
  getThemes: () => request<{ data: { themes: any[] } }>('/data/themes'),
  getAddons: () => request<{ data: { addons: any[] } }>('/data/addons'),

  // Public Live Artists (from Artist Panel)
  getPublicArtists: async (category?: string): Promise<LiveArtistItem[]> => {
    const params = new URLSearchParams({ limit: '100' });
    if (category && category !== 'all') params.set('category', category);
    const json = await request<{ data: { artists: any[] } }>(`/artists?${params.toString()}`);
    return (json?.data?.artists || []).filter((a) => sanitizeMediaUrl(a.photo?.url)).map(mapArtist);
  },

  // Bookings
  createBooking: (payload: any) =>
    request<{ data: { booking: any } }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMyBookings: () => request<{ data: { bookings: any[] } }>('/bookings'),

  cancelBooking: (id: string, cancelReason = '') =>
    request<{ data: { booking: any } }>(`/bookings/${id}/cancel`, {
      method: 'PUT',
      body: JSON.stringify({ cancelReason }),
    }),

  acceptQuotation: (id: string) =>
    request<{ data: { booking: any } }>(`/bookings/${id}/accept-quotation`, {
      method: 'PUT',
    }),

  submitFeedback: (id: string, feedback: { rating: number; text?: string }) =>
    request<{ data: { booking: any } }>(`/bookings/${id}/feedback`, {
      method: 'PUT',
      body: JSON.stringify(feedback),
    }),

  // Artist Show Bookings + Payment
  bookShow: (payload: any) =>
    request<{ data: { showBooking: any } }>('/shows/book', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMyShows: () => request<{ data: { shows: any[] } }>('/shows/my'),

  cancelShow: (id: string) =>
    request<{ data: { showBooking: any } }>(`/shows/${id}/cancel`, {
      method: 'PUT',
    }),
};

