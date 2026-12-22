import { useState, useEffect, useCallback } from 'react';
import { LiveArtistItem } from '../services/api';

const STORAGE_KEY = 'namastey_web_wishlist';

export function useWishlist() {
  const [items, setItems] = useState<LiveArtistItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const toggleWishlist = useCallback((artist: LiveArtistItem) => {
    setItems((prev) => {
      const exists = prev.some((a) => a.id === artist.id);
      if (exists) {
        return prev.filter((a) => a.id !== artist.id);
      }
      return [artist, ...prev];
    });
  }, []);

  const removeFromWishlist = useCallback((id: string) => {
    setItems((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const isWishlisted = useCallback(
    (id: string) => items.some((a) => a.id === id),
    [items],
  );

  return {
    items,
    toggleWishlist,
    removeFromWishlist,
    isWishlisted,
  };
}

