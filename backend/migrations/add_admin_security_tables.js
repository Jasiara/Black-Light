import pool from '../config/db.js';

const addAdminSecurityTables = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_two_factor (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        secret VARCHAR(64) NOT NULL,
        last_step BIGINT NOT NULL,
        enabled_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS admin_backup_codes (
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        code_hash CHAR(64) NOT NULL,
        PRIMARY KEY (user_id, code_hash)
      );
      -- Password accepted, code still needed. pending_secret is set while an
      -- authenticator app is being set up.
      CREATE TABLE IF NOT EXISTS admin_challenges (
        token_hash CHAR(64) PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        pending_secret VARCHAR(64),
        replaces_existing BOOLEAN NOT NULL DEFAULT FALSE,
        expires_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS admin_sessions (
        id_hash CHAR(64) PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS auth_attempts (
        key CHAR(64) PRIMARY KEY,
        attempts INTEGER NOT NULL,
        resets_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS admin_two_factor_resets (
        value_hash CHAR(64) PRIMARY KEY,
        applied_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
  } catch (error) {
    console.error('Error adding admin security tables:', error);
  }
};

export default addAdminSecurityTables;
