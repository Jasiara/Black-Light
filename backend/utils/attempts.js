import pool from '../config/db.js';
import { sha256 } from './hash.js';

// Counts are kept in the database because the server restarts often.
// The attempt is counted before the password or code is checked, so many
// requests sent at once cannot slip past the limit.
export const countAttempt = async (key, { limit, windowMinutes }) => {
  const { rows } = await pool.query(
    `INSERT INTO auth_attempts (key, attempts, resets_at)
     VALUES ($1, 1, NOW() + make_interval(mins => $2))
     ON CONFLICT (key) DO UPDATE SET
       attempts = CASE WHEN auth_attempts.resets_at <= NOW() THEN 1 ELSE auth_attempts.attempts + 1 END,
       resets_at = CASE WHEN auth_attempts.resets_at <= NOW() THEN EXCLUDED.resets_at ELSE auth_attempts.resets_at END
     RETURNING attempts, CEIL(EXTRACT(EPOCH FROM resets_at - NOW()) / 60)::int AS minutes_left`,
    [sha256(key), windowMinutes]
  );
  const { attempts, minutes_left: minutesLeft } = rows[0];
  return { allowed: attempts <= limit, minutesLeft: Math.max(1, minutesLeft) };
};

export const clearAttempts = (key) =>
  pool.query('DELETE FROM auth_attempts WHERE key = $1 OR resets_at <= NOW()', [sha256(key)]);

export const tooManyAttempts = (res, minutesLeft) =>
  res.status(429).json({
    error: `Too many tries. Please wait ${minutesLeft} minute${minutesLeft === 1 ? '' : 's'} and try again.`,
  });

// Render sits behind Cloudflare, which sets this header itself and overwrites
// any value the caller sends.
export const clientIp = (req) => req.headers['cf-connecting-ip'] || req.ip;
