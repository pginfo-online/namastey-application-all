import api from './api';

const CATEGORY_LABEL_MAP = {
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

const mapArtistToUI = (a) => {
  const basePrice = Number.isFinite(Number(a.basePrice)) ? Number(a.basePrice) : 0;
  return {
    id: a._id,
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
  avatar: a.photo?.url || '',
  image: a.photo?.url || '',
  bio: a.bio,
  languages: a.languages?.length ? a.languages : ['Hindi', 'English'],
  specialties: a.specialties?.length ? a.specialties : ['Live Welcome', 'Verified Artist'],
  isAvailable: a.isAvailable ?? true,
  isLiveBackend: true,
  };
};

const artistService = {
  getPublicArtists: async ({ category, city, search } = {}) => {
    const params = { limit: 100 };
    if (category && category !== 'all') params.category = category;
    if (city) params.city = city;
    if (search) params.search = search;

    const res = await api.get('/artists', { params });
    const list = res?.data?.artists || [];
    return list.filter((a) => a.photo?.url).map(mapArtistToUI);
  },

  getArtistById: async (id) => {
    const res = await api.get(`/artists/${id}`);
    const a = res?.data?.artist;
    return a ? mapArtistToUI(a) : null;
  },

  getMyProfile: async () => {
    const res = await api.get('/artists/me/profile');
    return res?.data?.artist || null;
  },

  saveMyProfile: async (formData) => {
    const res = await api.post('/artists/me/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res?.data?.artist || null;
  },

  toggleAvailability: async (isAvailable) => {
    const res = await api.patch('/artists/me/availability', { isAvailable });
    return res?.data?.artist || null;
  },

  getArtistShows: async () => {
    const res = await api.get('/shows/artist/me');
    return res?.data?.shows || [];
  },

  updateShowStatus: async (showId, status) => {
    const res = await api.patch(`/shows/${showId}/artist-status`, { status });
    return res?.data?.showBooking || null;
  },
};

export default artistService;

