import crypto from 'crypto';

// Six-digit, 30-second codes (RFC 6238), as used by authenticator apps.
const STEP_SECONDS = 30;
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const base32Decode = (text) => {
  let bits = '';
  for (const char of text) bits += BASE32.indexOf(char).toString(2).padStart(5, '0');
  const bytes = bits.match(/.{8}/g).map((byte) => parseInt(byte, 2));
  return Buffer.from(bytes);
};

// 32 base32 characters: a 160-bit secret. 256 is a multiple of 32, so no bias.
export const generateSecret = () =>
  Array.from(crypto.randomBytes(32), (byte) => BASE32[byte % 32]).join('');

export const codeForStep = (secret, step) => {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = crypto.createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const number = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(number % 1_000_000).padStart(6, '0');
};

// Returns the time step the code belongs to, or null if it is wrong. One step
// either side is accepted, for clocks that are slightly off.
export const findMatchingStep = (secret, code, now = Date.now()) => {
  if (!/^\d{6}$/.test(code)) return null;
  const current = Math.floor(now / 1000 / STEP_SECONDS);
  for (const step of [current, current - 1, current + 1]) {
    if (crypto.timingSafeEqual(Buffer.from(codeForStep(secret, step)), Buffer.from(code))) {
      return step;
    }
  }
  return null;
};

export const otpauthUri = (secret, email) =>
  `otpauth://totp/${encodeURIComponent('Black Light')}:${encodeURIComponent(email)}` +
  `?secret=${secret}&issuer=${encodeURIComponent('Black Light')}`;
