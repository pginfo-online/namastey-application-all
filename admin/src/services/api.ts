const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';
const TOKEN_KEY = 'namastey_admin_token';

export const getAdminToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setAdminToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.success === false) {
    throw new Error(json?.message || `Request failed (${res.status})`);
  }
  return json;
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<{ data: { user: any; token: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => request<{ data: { user: any } }>('/auth/me'),

  getDashboard: () => request<{ data: any }>('/admin/dashboard'),

  // Users
  getUsers: (params?: { role?: string; search?: string; isActive?: string }) => {
    const q = new URLSearchParams();
    if (params?.role && params.role !== 'all') q.set('role', params.role);
    if (params?.search?.trim()) q.set('search', params.search.trim());
    if (params?.isActive && params.isActive !== 'all') q.set('isActive', params.isActive);
    q.set('limit', '100');
    return request<{ data: { users: any[]; pagination?: any } }>(`/admin/users?${q.toString()}`);
  },
  updateUserStatus: (id: string, isActive: boolean) =>
    request(`/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  updateUserRole: (id: string, role: 'customer' | 'artist' | 'admin') =>
    request(`/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  deleteUser: (id: string) =>
    request(`/admin/users/${id}`, {
      method: 'DELETE',
    }),

  // Artists
  getArtists: (params?: { approvalStatus?: string; category?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.approvalStatus && params.approvalStatus !== 'all') {
      q.set('approvalStatus', params.approvalStatus);
    }
    if (params?.category && params.category !== 'all') {
      q.set('category', params.category);
    }
    if (params?.search?.trim()) {
      q.set('search', params.search.trim());
    }
    q.set('limit', '100');
    return request<{ data: { artists: any[]; pagination?: any } }>(`/admin/artists?${q.toString()}`);
  },
  updateArtistApproval: (id: string, approvalStatus: 'approved' | 'rejected' | 'pending', rejectionReason = '') =>
    request<{ data: { artist: any } }>(`/admin/artists/${id}/approval`, {
      method: 'PATCH',
      body: JSON.stringify({ approvalStatus, rejectionReason }),
    }),
  updateArtistDetails: (
    id: string,
    payload: {
      displayName?: string;
      specialty?: string;
      city?: string;
      category?: string;
      basePrice?: number;
      experienceYears?: number;
      rating?: number;
      welcomesHosted?: number;
      isAvailable?: boolean;
    }
  ) =>
    request<{ data: { artist: any } }>(`/admin/artists/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteArtist: (id: string) =>
    request(`/admin/artists/${id}`, {
      method: 'DELETE',
    }),

  // Welcome Bookings
  getBookings: (params?: { status?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status && params.status !== 'all') q.set('status', params.status);
    if (params?.search?.trim()) q.set('search', params.search.trim());
    q.set('limit', '100');
    return request<{ data: { bookings: any[]; pagination?: any } }>(`/admin/bookings?${q.toString()}`);
  },
  getBookingDetail: (id: string) => request<{ data: { booking: any } }>(`/bookings/${id}`),
  sendQuotation: (id: string, price: number, notes: string) =>
    request(`/bookings/${id}/quotation`, {
      method: 'PUT',
      body: JSON.stringify({ price, notes }),
    }),
  assignTeam: (id: string, assignedName: string, assignedPhone: string) =>
    request(`/bookings/${id}/assign`, {
      method: 'PUT',
      body: JSON.stringify({ assignedName, assignedPhone }),
    }),
  updateBookingStatus: (id: string, status: string, comment: string) =>
    request(`/bookings/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, comment }),
    }),
  deleteBooking: (id: string) =>
    request(`/admin/bookings/${id}`, {
      method: 'DELETE',
    }),

  // Artist Show Bookings & Ticket Passes
  getShows: (params?: { status?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status && params.status !== 'all') q.set('status', params.status);
    if (params?.search?.trim()) q.set('search', params.search.trim());
    q.set('limit', '100');
    return request<{ data: { shows: any[]; pagination?: any } }>(`/admin/shows?${q.toString()}`);
  },
  updateShowStatus: (
    id: string,
    payload: { status?: 'confirmed' | 'completed' | 'cancelled'; paymentStatus?: 'paid' | 'pending' }
  ) =>
    request<{ data: { showBooking: any } }>(`/admin/shows/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteShow: (id: string) =>
    request(`/admin/shows/${id}`, {
      method: 'DELETE',
    }),

  // Catalog & Platform Reference Data (shared across Website & Mobile)
  getCatalogData: async () => {
    const [cities, packages, themes, addons, categories] = await Promise.all([
      request<{ data: { cities: any[] } }>('/data/cities'),
      request<{ data: { packages: any[] } }>('/data/packages'),
      request<{ data: { themes: any[] } }>('/data/themes'),
      request<{ data: { addons: any[] } }>('/data/addons'),
      request<{ data: { categories: any[] } }>('/data/categories'),
    ]);
    return {
      cities: cities.data?.cities || [],
      packages: packages.data?.packages || [],
      themes: themes.data?.themes || [],
      addons: addons.data?.addons || [],
      categories: categories.data?.categories || [],
    };
  },
};
