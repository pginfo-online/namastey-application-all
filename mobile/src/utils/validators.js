export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validateMobile = (mobile) => {
  return /^[6-9]\d{9}$/.test(mobile);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateName = (name) => {
  return name && name.trim().length >= 2;
};

/**
 * Normalizes OS-autofilled or typed Indian mobile numbers (e.g. "+91 98765 43210", "09876543210")
 * into a 10-digit string without losing trailing digits.
 */
export const normalizeIndianMobile = (raw = '') => {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
};

/**
 * Extracts a 6-digit OTP when OS autofill or user pastes an entire SMS message,
 * or keeps up to 6 numeric digits while typing.
 */
export const extractSixDigitOtp = (raw = '') => {
  const text = String(raw);
  if (text.length > 6) {
    const match = text.match(/\b(\d{6})\b/);
    if (match) return match[1];
  }
  return text.replace(/\D/g, '').slice(0, 6);
};
