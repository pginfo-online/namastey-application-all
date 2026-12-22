import * as SecureStore from 'expo-secure-store';
import { validateMobile } from './validators';

const RECENT_MOBILES_KEY = 'namastey_recent_mobiles';

export const getRecentMobiles = async () => {
  try {
    const raw = await SecureStore.getItemAsync(RECENT_MOBILES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((m) => validateMobile(m)) : [];
  } catch {
    return [];
  }
};

export const saveRecentMobile = async (mobile) => {
  if (!validateMobile(mobile)) return;
  try {
    const existing = await getRecentMobiles();
    const next = [mobile, ...existing.filter((m) => m !== mobile)].slice(0, 3);
    await SecureStore.setItemAsync(RECENT_MOBILES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
};

