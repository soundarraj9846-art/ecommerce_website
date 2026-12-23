const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

const VALID_ORDER_STATUSES = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function isValidPhone(phone) {
  return typeof phone === 'string' && PHONE_REGEX.test(phone.trim());
}

function isPositiveInteger(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

function isNonNegativeInteger(value) {
  const num = Number(value);
  return Number.isInteger(num) && num >= 0;
}

function isValidImagePathOrUrl(image) {
  if (typeof image !== 'string') return false;
  const trimmed = image.trim();
  if (!trimmed || trimmed.length > 500) return false;
  // Allow relative app paths (e.g. /images/headphones.svg) or http/https URLs
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  );
}

module.exports = {
  VALID_ORDER_STATUSES,
  isValidEmail,
  isValidPhone,
  isPositiveInteger,
  isNonNegativeInteger,
  isValidImagePathOrUrl,
};
