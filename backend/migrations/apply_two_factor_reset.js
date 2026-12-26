import pool from '../config/db.js';
import { sha256 } from '../utils/hash.js';
import { endAllAdminAccess } from '../utils/adminAuth.js';

// Last resort when both the phone and the backup codes are gone: put any new
// value in ADMIN_2FA_RESET and restart. Each value works once, so leaving it
// set does not switch two-factor off again on later restarts.
export const applyTwoFactorReset = async () => {
  const value = process.env.ADMIN_2FA_RESET;
  if (!value) return;
  try {
    const { rowCount } = await pool.query(
      'INSERT INTO admin_two_factor_resets (value_hash) VALUES ($1) ON CONFLICT DO NOTHING',
      [sha256(value)]
    );
    if (rowCount === 0) return;
    await pool.query('DELETE FROM admin_two_factor');
    await pool.query('DELETE FROM admin_backup_codes');
    await endAllAdminAccess();
    console.warn('Admin two-factor was reset by ADMIN_2FA_RESET. Sign in now to set it up again.');
  } catch (error) {
    console.error('Error resetting admin two-factor:', error);
  }
};
