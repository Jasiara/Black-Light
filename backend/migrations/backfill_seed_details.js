import pool from '../config/db.js';
import { SEED_BUSINESSES } from '../config/schema.js';
import { GREENSBORO_BUSINESSES } from './seed_greensboro_businesses.js';

// Seeding skips businesses that already exist, so details added to the seed
// lists later (phone, email, website, hours) never reach existing rows.
// This fills those fields in, but only where the database value is still
// empty and the row has no owner, so owner and admin edits are never overwritten.
//
// Safe to run on every boot: once a field is filled, COALESCE leaves it alone.

// Seed websites that turned out to be bad. Removed only if still unchanged.
const BAD_WEBSITES = [
  // Domain lapsed and now redirects to a spam site (checked Dec 2026).
  ['Gillespie Grill', 'https://www.gillespiegrill.com'],
];

export const backfillSeedDetails = async () => {
  try {
    for (const [name, website] of BAD_WEBSITES) {
      await pool.query(
        `UPDATE businesses SET website = NULL, updated_at = CURRENT_TIMESTAMP
         WHERE name = $1 AND website = $2 AND business_owner_id IS NULL`,
        [name, website]
      );
    }

    let filled = 0;
    for (const b of [...SEED_BUSINESSES, ...GREENSBORO_BUSINESSES]) {
      if (!b.phone && !b.email && !b.website && !b.hours) continue;
      const res = await pool.query(
        `UPDATE businesses SET
           phone   = COALESCE(phone, $3),
           email   = COALESCE(email, $4),
           website = COALESCE(website, $5),
           hours   = COALESCE(hours, $6::jsonb),
           updated_at = CURRENT_TIMESTAMP
         WHERE name = $1 AND address = $2 AND business_owner_id IS NULL
           AND ((phone IS NULL AND $3::text IS NOT NULL)
             OR (email IS NULL AND $4::text IS NOT NULL)
             OR (website IS NULL AND $5::text IS NOT NULL)
             OR (hours IS NULL AND $6::jsonb IS NOT NULL))`,
        [b.name, b.address, b.phone ?? null, b.email ?? null, b.website ?? null, b.hours ?? null]
      );
      filled += res.rowCount;
    }

    if (filled) console.log(`✓ Filled in missing details for ${filled} seeded businesses`);
  } catch (error) {
    console.error('Error backfilling seed business details:', error);
  }
};
