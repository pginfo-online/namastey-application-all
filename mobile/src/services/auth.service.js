import api, { setAuthHeader, removeAuthHeader } from './api';

const authService = {
  register: async (data) => {
    const res = await api.post('/auth/register', data);
    return res.data; // { user, token }
  },

  login: async (data) => {
    const res = await api.post('/auth/login', data);
    return res.data;
  },

  sendOtp: async (mobile, purpose = 'register') => {
    const res = await api.post('/auth/send-otp', { mobile, purpose });
    return res.data;
  },

  verifyOtp: async (mobile, otp, purpose = 'register') => {
    const res = await api.post('/auth/verify-otp', { mobile, otp, purpose });
    return res.data;
  },

  loginWithOtp: async (mobile, otp) => {
    const res = await api.post('/auth/login-otp', { mobile, otp });
    return res.data;
  },

  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data.user;
  },

  setAuthHeader,
  removeAuthHeader,
};

export default authService;
