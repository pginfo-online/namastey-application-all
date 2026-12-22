const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';
const TOKEN_KEY = 'namastey_web_token';

export const getStoredToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.success === false) {
    throw new Error(json?.message || `Request failed (${res.status})`);
  }
  return json;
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

const mapArtist = (a: any): LiveArtistItem => ({
  id: a._id || a.id,
  name: a.displayName,
  role: a.specialty,
  specialty: a.specialty,
  category: CATEGORY_LABEL_MAP[a.category] || a.category,
  categoryId: a.category,
  city: a.city,
  rating: a.rating ?? 5.0,
  welcomesHosted: a.welcomesHosted ?? 0,
  price: `₹${a.basePrice}`,
  priceLabel: `From ₹${a.basePrice}`,
  experience: `${a.experienceYears}+ yrs • Verified`,
  avatar: a.photo?.url || '',
  image: a.photo?.url || '',
  bio: a.bio,
  specialties: a.specialties?.length ? a.specialties : ['Live Welcome', 'Verified Artist'],
  languages: a.languages || ['English', 'Hindi'],
  isLiveBackend: true,
});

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
    const qs = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    const json = await request<{ data: { artists: any[] } }>(`/artists${qs}`);
    return (json?.data?.artists || []).filter((a) => a.photo?.url).map(mapArtist);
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

