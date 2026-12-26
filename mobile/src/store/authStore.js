import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import authService from '../services/auth.service';
import { setOnUnauthorized } from '../services/api';

const AUTH_TOKEN_KEY = 'namastey_token';
const AUTH_USER_KEY = 'namastey_user';

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,

  // Initialize — restore session from SecureStore (with 2.5s failsafe timeout) & verify token
  initialize: async () => {
    set({ isLoading: true });
    setOnUnauthorized(() => {
      get().logout();
    });
    try {
      const readSession = Promise.all([
        SecureStore.getItemAsync(AUTH_TOKEN_KEY),
        SecureStore.getItemAsync(AUTH_USER_KEY),
      ]);
      const timeout = new Promise((resolve) => setTimeout(() => resolve([null, null]), 2500));
      const [token, userRaw] = await Promise.race([readSession, timeout]);

      if (token && userRaw) {
        const user = JSON.parse(userRaw);
        authService.setAuthHeader(token);
        set({ user, token, isAuthenticated: true });
        authService
          .getMe()
          .then((freshUser) => {
            if (freshUser) {
              get().updateUser(freshUser);
            }
          })
          .catch((err) => {
            const status = err?.response?.status;
            if (status === 401 || status === 403) {
              get().logout();
            }
          });
      }
    } catch (_) {
      // Silent — treat as unauthenticated
    } finally {
      set({ isLoading: false, isInitialized: true });
    }
  },

  // Register
  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const { user, token } = await authService.register(data);
      await get()._persistSession(user, token);
      set({ user, token, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed.';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  // Login
  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const { user, token } = await authService.login(data);
      await get()._persistSession(user, token);
      set({ user, token, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed.';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  // Login with Mobile SMS OTP
  loginWithOtp: async (mobile, otp) => {
    set({ isLoading: true, error: null });
    try {
      const { user, token } = await authService.loginWithOtp(mobile, otp);
      await get()._persistSession(user, token);
      set({ user, token, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'OTP login failed.';
      set({ error: message, isLoading: false });
      return { success: false, message };
    }
  },

  // Logout
  logout: async () => {
    try {
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(AUTH_USER_KEY);
    } catch (_) {
      // Ignore secure store deletion failures during logout
    } finally {
      authService.removeAuthHeader();
      set({ user: null, token: null, isAuthenticated: false, error: null });
    }
  },

  // Update user in store (after profile update)
  updateUser: (updatedUser) => {
    set({ user: updatedUser });
    SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(updatedUser)).catch(() => {});
  },

  clearError: () => set({ error: null }),

  // Private: persist session
  _persistSession: async (user, token) => {
    authService.setAuthHeader(token);
    await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
    await SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(user));
  },
}));

export default useAuthStore;
