import test from 'node:test';
import assert from 'node:assert/strict';
import {
  combineScheduledDateAndTime,
  extractSixDigitOtp,
  normalizeIndianMobile,
  validateEmail,
  validateImageAsset,
  validateMobile,
  validateName,
  validatePassword,
  validatePaymentDetails,
} from '../src/utils/validators.js';
import { formatPrice, getInitials } from '../src/utils/formatters.js';

test('mobile validators handle Indian mobile numbers, OTP parsing, and credentials', () => {
  assert.equal(normalizeIndianMobile('+91 99234 00506'), '9923400506');
  assert.equal(normalizeIndianMobile('09923400506'), '9923400506');
  assert.equal(validateMobile('9923400506'), true);
  assert.equal(validateMobile('1234567890'), false);

  assert.equal(
    extractSixDigitOtp('<#> Dear User, Namaste login verification code is 778102. Valid for 5 minutes.'),
    '778102'
  );
  assert.equal(validateEmail('artist@namasteyindia.in'), true);
  assert.equal(validateEmail('bad@email'), false);
  assert.equal(validateName('A'), false);
  assert.equal(validateName('Vrinda'), true);
  assert.equal(validatePassword('123456'), true);
});

test('combineScheduledDateAndTime merges selected date and HH:mm time for same-day bookings', () => {
  const baseDate = new Date(2027, 4, 10, 9, 0, 0, 0);
  const combined = combineScheduledDateAndTime(baseDate, '21:45');
  assert.ok(combined instanceof Date);
  assert.equal(combined.getFullYear(), 2027);
  assert.equal(combined.getMonth(), 4);
  assert.equal(combined.getDate(), 10);
  assert.equal(combined.getHours(), 21);
  assert.equal(combined.getMinutes(), 45);
  assert.equal(combineScheduledDateAndTime(baseDate, '99:99'), null);
});

test('validatePaymentDetails enforces UPI and Luhn Card validation rules', () => {
  assert.equal(
    validatePaymentDetails({ paymentMethod: 'upi', upiId: 'user@okaxis' }),
    null
  );
  assert.match(
    validatePaymentDetails({ paymentMethod: 'upi', upiId: 'user' }),
    /valid UPI ID/
  );
  assert.equal(
    validatePaymentDetails({
      paymentMethod: 'card',
      cardNumber: '4111111111111111',
      cardExpiry: '11/29',
      cardCvv: '456',
    }),
    null
  );
  assert.match(
    validatePaymentDetails({
      paymentMethod: 'card',
      cardNumber: '4111111111111112',
      cardExpiry: '11/29',
      cardCvv: '456',
    }),
    /card number/
  );
});

test('validateImageAsset checks MIME types and 5 MB limit', () => {
  assert.equal(
    validateImageAsset({ uri: 'file:///photo.jpg', mimeType: 'image/jpeg', fileSize: 1024 * 1024 }),
    null
  );
  assert.match(
    validateImageAsset({ uri: 'file:///doc.pdf', mimeType: 'application/pdf', fileSize: 1024 }),
    /JPG, PNG, or WebP/
  );
  assert.match(
    validateImageAsset({ uri: 'file:///huge.png', mimeType: 'image/png', fileSize: 6 * 1024 * 1024 }),
    /5 MB/
  );
});

test('formatters format INR prices and initials cleanly', () => {
  assert.equal(formatPrice(15000), '₹15,000');
  assert.equal(formatPrice(null), '₹0');
  assert.equal(getInitials('Aarav Mehta'), 'AM');
});

