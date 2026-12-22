import { create } from 'zustand';
import storage from '../utils/storage';

const WISHLIST_KEY = 'namastey_wishlist_artists';

const useWishlistStore = create((set, get) => ({
  items: [],
  loaded: false,

  loadWishlist: async () => {
    try {
      const raw = await storage.get(WISHLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          set({ items: parsed, loaded: true });
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    set({ loaded: true });
  },

  toggleWishlist: async (artist) => {
    if (!artist?.id) return;
    const current = get().items;
    const exists = current.some((a) => a.id === artist.id);
    const next = exists
      ? current.filter((a) => a.id !== artist.id)
      : [artist, ...current];
    set({ items: next });
    try {
      await storage.set(WISHLIST_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    return !exists;
  },

  isWishlisted: (id) => get().items.some((a) => a.id === id),
}));

export default useWishlistStore;

