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

export const validateUpiId = (upiId = '') => /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(String(upiId).trim());

export const passesLuhnCheck = (digits) => {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (Number.isNaN(d)) return false;
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

export const validateCardNumber = (cardNumber = '') => {
  const digits = String(cardNumber).replace(/\D/g, '');
  return digits.length >= 13 && digits.length <= 19 && passesLuhnCheck(digits);
};

export const validateCardExpiry = (expiry = '') => {
  const match = String(expiry).trim().match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) return false;
  const expMonth = Number(match[1]);
  const expYear = 2000 + Number(match[2]);
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;
  return expYear > curYear || (expYear === curYear && expMonth >= curMonth);
};

export const validateCardCvv = (cvv = '') => /^\d{3,4}$/.test(String(cvv).trim());

export const validatePaymentDetails = ({ paymentMethod, upiId, cardNumber, cardExpiry, cardCvv }) => {
  if (paymentMethod === 'upi' && !validateUpiId(upiId)) {
    return 'Please enter a valid UPI ID (e.g. name@okicici).';
  }
  if (paymentMethod === 'card') {
    if (!validateCardNumber(cardNumber)) return 'Please enter a valid 13–19 digit card number.';
    if (!validateCardExpiry(cardExpiry)) return 'Please enter a valid future card expiry (MM/YY).';
    if (!validateCardCvv(cardCvv)) return 'Please enter a valid 3 or 4 digit CVV.';
  }
  return null;
};

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const validateImageAsset = (asset) => {
  if (!asset?.uri) return 'Please select a valid image.';
  if (asset.mimeType && !ALLOWED_IMAGE_MIMES.includes(String(asset.mimeType).toLowerCase())) {
    return 'Only JPG, PNG, or WebP images are supported.';
  }
  if (typeof asset.fileSize === 'number' && asset.fileSize > MAX_IMAGE_BYTES) {
    return 'Image size must be 5 MB or smaller.';
  }
  return null;
};

export const combineScheduledDateAndTime = (dateValue, timeStr) => {
  if (!dateValue) return null;
  const d = dateValue instanceof Date ? new Date(dateValue.getTime()) : new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  const match = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  d.setHours(hours, minutes, 0, 0);
  return d;
};
