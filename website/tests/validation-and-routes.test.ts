import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractSixDigitOtp,
  normalizeIndianMobile,
  parseScheduledDateTime,
  passesLuhnCheck,
  sanitizeMediaUrl,
  validateEmail,
  validateIndianMobile,
  validateName,
  validatePassword,
  validatePaymentInput,
} from '../src/utils/validation.ts';
import { getArtistIdFromRoute, normalizeRoute } from '../src/routes.ts';

test('normalizeIndianMobile strips +91, 0 prefix, spaces, and keeps 10 digits', () => {
  assert.equal(normalizeIndianMobile('+91 98765 43210'), '9876543210');
  assert.equal(normalizeIndianMobile('09876543210'), '9876543210');
  assert.equal(normalizeIndianMobile('98765-43210'), '9876543210');
  assert.equal(normalizeIndianMobile('123'), '123');
});

test('extractSixDigitOtp extracts 6-digit OTP from DLT SMS body or numeric input', () => {
  assert.equal(
    extractSixDigitOtp('<#> Dear User, Namaste login verification code is 482910. Valid for 5 minutes.'),
    '482910'
  );
  assert.equal(extractSixDigitOtp('12a34b56'), '123456');
});

test('contact validators align with backend DTO bounds', () => {
  assert.equal(validateIndianMobile('9876543210'), true);
  assert.equal(validateIndianMobile('5876543210'), false);
  assert.equal(validateIndianMobile('98765'), false);

  assert.equal(validateEmail('user@example.com'), true);
  assert.equal(validateEmail('invalid-email'), false);

  assert.equal(validateName('A'), false);
  assert.equal(validateName('Aarav Mehta'), true);
  assert.equal(validateName('A'.repeat(51)), false);

  assert.equal(validatePassword('12345'), false);
  assert.equal(validatePassword('secret123'), true);
});

test('parseScheduledDateTime prevents RangeError on empty or malformed inputs', () => {
  assert.equal(parseScheduledDateTime('', '18:30'), null);
  assert.equal(parseScheduledDateTime('2027-99-99', '18:30'), null);
  const valid = parseScheduledDateTime('2027-01-15', '18:30');
  assert.ok(valid instanceof Date);
  assert.equal(valid?.getHours(), 18);
  assert.equal(valid?.getMinutes(), 30);
});

test('validatePaymentInput validates UPI and Luhn-checked Card details cleanly', () => {
  assert.equal(
    validatePaymentInput({
      paymentMethod: 'upi',
      upiId: 'invalid-upi',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
    }),
    'Please enter a valid UPI ID (e.g. name@okicici).'
  );
  assert.equal(
    validatePaymentInput({
      paymentMethod: 'upi',
      upiId: 'namastey@okicici',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
    }),
    null
  );

  assert.equal(passesLuhnCheck('4111111111111111'), true);
  assert.equal(passesLuhnCheck('4111111111111112'), false);

  assert.equal(
    validatePaymentInput({
      paymentMethod: 'card',
      upiId: '',
      cardNumber: '4111 1111 1111 1111',
      cardExpiry: '12/30',
      cardCvv: '123',
    }),
    null
  );
  assert.equal(
    validatePaymentInput({
      paymentMethod: 'card',
      upiId: '',
      cardNumber: '4111111111111111',
      cardExpiry: '01/20',
      cardCvv: '123',
    }),
    'Card expiry date cannot be in the past.'
  );
});

test('sanitizeMediaUrl blocks javascript/data URIs and preserves https/relative URLs', () => {
  assert.equal(sanitizeMediaUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeMediaUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeMediaUrl('https://res.cloudinary.com/demo/image.jpg'), 'https://res.cloudinary.com/demo/image.jpg');
  assert.equal(sanitizeMediaUrl('/assets/host.jpg'), '/assets/host.jpg');
});

test('route normalization and malformed artist URL decoding do not crash', () => {
  assert.equal(normalizeRoute('/unknown-page'), '/');
  assert.equal(normalizeRoute('/top-hosts/'), '/top-hosts');
  assert.equal(getArtistIdFromRoute('/artist/host-1'), 'host-1');
  assert.equal(getArtistIdFromRoute('/artist/%E0%A4%A'), '%E0%A4%A');
});

