export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const UPI_ID_REGEX = /^[\w.-]{2,}@[a-zA-Z]{2,}$/;

export const normalizeIndianMobile = (raw = ''): string => {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('91')) return digits.slice(-10);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(0, 10);
};

export const extractSixDigitOtp = (raw = ''): string => {
  const text = String(raw);
  if (text.length > 6) {
    const match = text.match(/\b(\d{6})\b/);
    if (match) return match[1];
  }
  return text.replace(/\D/g, '').slice(0, 6);
};

export const validateIndianMobile = (mobile: string): boolean =>
  INDIAN_MOBILE_REGEX.test(String(mobile || '').trim());

export const validateEmail = (email: string): boolean =>
  EMAIL_REGEX.test(String(email || '').trim());

export const validateName = (name: string): boolean => {
  const len = String(name || '').trim().length;
  return len >= 2 && len <= 50;
};

export const validatePassword = (password: string): boolean =>
  typeof password === 'string' && password.length >= 6 && password.length <= 128;

export const getTodayDateInputValue = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const parseScheduledDateTime = (dateStr: string, timeStr: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') || !/^\d{2}:\d{2}$/.test(timeStr || '')) {
    return null;
  }
  const dt = new Date(`${dateStr}T${timeStr}:00`);
  return Number.isNaN(dt.getTime()) ? null : dt;
};

export const passesLuhnCheck = (digits: string): boolean => {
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

export const validatePaymentInput = ({
  paymentMethod,
  upiId,
  cardNumber,
  cardExpiry,
  cardCvv,
}: {
  paymentMethod: string;
  upiId: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
}): string | null => {
  if (paymentMethod === 'upi') {
    if (!UPI_ID_REGEX.test(upiId.trim())) {
      return 'Please enter a valid UPI ID (e.g. name@okicici).';
    }
    return null;
  }
  if (paymentMethod === 'card') {
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 19 || !passesLuhnCheck(digits)) {
      return 'Please enter a valid 13–19 digit card number.';
    }
    const expMatch = cardExpiry.trim().match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!expMatch) {
      return 'Please enter card expiry in MM/YY format.';
    }
    const expMonth = Number(expMatch[1]);
    const expYear = 2000 + Number(expMatch[2]);
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;
    if (expYear < curYear || (expYear === curYear && expMonth < curMonth)) {
      return 'Card expiry date cannot be in the past.';
    }
    if (!/^\d{3,4}$/.test(cardCvv.trim())) {
      return 'Please enter a valid 3 or 4 digit CVV.';
    }
  }
  return null;
};

export const sanitizeMediaUrl = (url?: string | null): string => {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (raw.startsWith('/') || /^https?:\/\//i.test(raw)) {
    return raw;
  }
  return '';
};

