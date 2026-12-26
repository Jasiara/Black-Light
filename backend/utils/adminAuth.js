import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { sha256 } from './hash.js';
import { countAttempt, clearAttempts } from './attempts.js';
import { findMatchingStep, generateSecret, otpauthUri } from './totp.js';

const CHALLENGE_MINUTES = 10;
const SESSION_HOURS = 12;
const BACKUP_CODE_COUNT = 8;
const BACKUP_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no look-alikes (I, L, O, 0, 1)
const CODE_LIMIT = { limit: 10, windowMinutes: 60 };

const randomToken = () => crypto.randomBytes(32).toString('base64url');

const generateBackupCode = () => {
  const chars = Array.from({ length: 10 }, () => BACKUP_ALPHABET[crypto.randomInt(BACKUP_ALPHABET.length)]);
  return `${chars.slice(0, 5).join('')}-${chars.slice(5).join('')}`;
};

const hashBackupCode = (code) => sha256(code.toUpperCase().replace(/[^A-Z0-9]/g, ''));

const createChallenge = async (userId, pendingSecret, replacesExisting) => {
  const challenge = randomToken();
  await pool.query('DELETE FROM admin_challenges WHERE expires_at <= NOW()');
  await pool.query(
    `INSERT INTO admin_challenges (token_hash, user_id, pending_secret, replaces_existing, expires_at)
     VALUES ($1, $2, $3, $4, NOW() + make_interval(mins => $5))`,
    [sha256(challenge), userId, pendingSecret, replacesExisting, CHALLENGE_MINUTES]
  );
  return challenge;
};

const createSetupChallenge = async (user, replacesExisting) => {
  const secret = generateSecret();
  return {
    twoFactor: 'setup',
    challenge: await createChallenge(user.id, secret, replacesExisting),
    secret,
    otpauthUri: otpauthUri(secret, user.email),
  };
};

// Called once the admin's password has been accepted. Gives no access by itself.
export const startAdminSignIn = async (user) => {
  const { rows } = await pool.query('SELECT 1 FROM admin_two_factor WHERE user_id = $1', [user.id]);
  if (rows.length === 0) return createSetupChallenge(user, false);
  return { twoFactor: 'verify', challenge: await createChallenge(user.id, null, false) };
};

// Swaps to a new authenticator app. The old one keeps working until the new one is confirmed.
export const startAuthenticatorChange = (user) => createSetupChallenge(user, true);

export const findChallenge = async (challenge) => {
  const { rows } = await pool.query(
    `SELECT c.token_hash, c.user_id, c.pending_secret, c.replaces_existing, u.email, u.name, u.user_type
     FROM admin_challenges c JOIN users u ON u.id = c.user_id
     WHERE c.token_hash = $1 AND c.expires_at > NOW() AND u.is_admin = TRUE`,
    [sha256(challenge)]
  );
  return rows[0] || null;
};

// Checks a code from the authenticator app, or a backup code. Each works once.
// Returns { ok } or { ok: false, minutesLeft } when there have been too many tries.
export const checkAdminCode = async (userId, input) => {
  const code = input.replace(/\s/g, '');

  if (!/^\d{6}$/.test(code)) {
    const used = await pool.query(
      'DELETE FROM admin_backup_codes WHERE user_id = $1 AND code_hash = $2 RETURNING user_id',
      [userId, hashBackupCode(code)]
    );
    return { ok: used.rowCount === 1 };
  }

  // Backup codes are too long to guess, so they skip this limit. That way
  // someone else's wrong guesses can never shut the admin out completely.
  const limitKey = `admin-code:${userId}`;
  const { allowed, minutesLeft } = await countAttempt(limitKey, CODE_LIMIT);
  if (!allowed) return { ok: false, minutesLeft };

  const { rows } = await pool.query('SELECT secret FROM admin_two_factor WHERE user_id = $1', [userId]);
  const step = rows[0] ? findMatchingStep(rows[0].secret, code) : null;
  if (step === null) return { ok: false };

  const accepted = await pool.query(
    'UPDATE admin_two_factor SET last_step = $1 WHERE user_id = $2 AND secret = $3 AND last_step < $1',
    [step, userId, rows[0].secret]
  );
  if (accepted.rowCount === 0) return { ok: false };

  await clearAttempts(limitKey);
  return { ok: true };
};

// Saves the authenticator app being set up. Returns new backup codes, or null
// if the code is wrong or another setup finished first.
export const confirmSetup = async (challenge, input) => {
  const step = findMatchingStep(challenge.pending_secret, input.replace(/\s/g, ''));
  if (step === null) return null;

  const backupCodes = Array.from({ length: BACKUP_CODE_COUNT }, generateBackupCode);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const claimed = await client.query('DELETE FROM admin_challenges WHERE token_hash = $1', [challenge.token_hash]);
    const saved = claimed.rowCount === 1 && await client.query(
      `INSERT INTO admin_two_factor (user_id, secret, last_step) VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE
         SET secret = EXCLUDED.secret, last_step = EXCLUDED.last_step, enabled_at = NOW()
         WHERE $4::boolean`,
      [challenge.user_id, challenge.pending_secret, step, challenge.replaces_existing]
    );
    if (!saved || saved.rowCount === 0) {
      await client.query('ROLLBACK');
      return null;
    }
    await client.query('DELETE FROM admin_backup_codes WHERE user_id = $1', [challenge.user_id]);
    await client.query(
      'INSERT INTO admin_backup_codes (user_id, code_hash) SELECT $1, unnest($2::text[])',
      [challenge.user_id, backupCodes.map(hashBackupCode)]
    );
    await client.query('DELETE FROM admin_challenges WHERE user_id = $1', [challenge.user_id]);
    await client.query('DELETE FROM admin_sessions WHERE user_id = $1', [challenge.user_id]);
    await client.query('COMMIT');
    return backupCodes;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Uses up the challenge. False means another request got there first, or the
// password was changed in the meantime.
export const consumeChallenge = async (challenge) => {
  const { rowCount } = await pool.query('DELETE FROM admin_challenges WHERE token_hash = $1', [challenge.token_hash]);
  return rowCount === 1;
};

// The admin's token names a row in admin_sessions. Without that row the token
// is worthless, so a stolen JWT_SECRET cannot be used to forge admin access,
// and deleting the row signs the admin out.
export const createAdminToken = async (user) => {
  const sessionId = randomToken();
  await pool.query('DELETE FROM admin_sessions WHERE expires_at <= NOW()');
  await pool.query(
    'INSERT INTO admin_sessions (id_hash, user_id, expires_at) VALUES ($1, $2, NOW() + make_interval(hours => $3))',
    [sha256(sessionId), user.id, SESSION_HOURS]
  );
  return jwt.sign(
    { id: user.id, email: user.email, isAdmin: true, userType: user.user_type, sessionId },
    process.env.JWT_SECRET,
    { expiresIn: `${SESSION_HOURS}h` }
  );
};

export const isLiveAdminSession = async (decoded) => {
  if (typeof decoded.sessionId !== 'string') return false;
  const { rows } = await pool.query(
    `SELECT 1 FROM admin_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id_hash = $1 AND s.user_id = $2 AND s.expires_at > NOW() AND u.is_admin = TRUE`,
    [sha256(decoded.sessionId), decoded.id]
  );
  return rows.length === 1;
};

export const endAdminSession = (sessionId) =>
  pool.query('DELETE FROM admin_sessions WHERE id_hash = $1', [sha256(sessionId)]);

export const endAllAdminAccess = async () => {
  await pool.query('DELETE FROM admin_challenges');
  await pool.query('DELETE FROM admin_sessions');
};
