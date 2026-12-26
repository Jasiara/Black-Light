import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { endAllAdminAccess } from '../utils/adminAuth.js';

const ADMIN_EMAIL = 'admin@blacklight.com';
const MIN_PASSWORD_LENGTH = 12;
// Not a bcrypt hash, so no password can ever match it.
const LOCKED = '!locked';

// Keeps the admin account's password in step with the ADMIN_PASSWORD
// environment variable. The password must never be written in this repo,
// which is public. With no usable ADMIN_PASSWORD, admin login is locked.
export const syncAdminAccount = async () => {
  try {
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      await pool.query(
        'UPDATE users SET password = $1 WHERE email = $2 AND is_admin = TRUE',
        [LOCKED, ADMIN_EMAIL]
      );
      await endAllAdminAccess();
      console.warn(
        password
          ? `Admin login is locked: ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters`
          : 'Admin login is locked: ADMIN_PASSWORD is not set'
      );
      return;
    }

    const { rows } = await pool.query(
      'SELECT password, is_admin FROM users WHERE email = $1',
      [ADMIN_EMAIL]
    );
    if (rows[0]?.is_admin && (await bcrypt.compare(password, rows[0].password))) return;

    await pool.query(
      `INSERT INTO users (email, password, name, is_admin)
       VALUES ($1, $2, 'Admin User', TRUE)
       ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password, is_admin = TRUE`,
      [ADMIN_EMAIL, await bcrypt.hash(password, 10)]
    );
    await endAllAdminAccess();
    console.log('Admin password updated from ADMIN_PASSWORD');
  } catch (error) {
    console.error('Error syncing admin account:', error);
  }
};
