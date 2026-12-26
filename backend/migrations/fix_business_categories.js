import pool from '../config/db.js';
import { isValidCategory } from '../constants/categories.js';

// Older seeds used category names that aren't in the shared list
// (backend/constants/categories.js). This renames them on rows already in the
// database. It only touches rows that still have an old name, so it is safe to
// run on every boot and never overrides a category someone chose later.

// Old name -> new name, for most rows.
const LEGACY_CATEGORY_MAP = {
  'Food & Dining': 'Food & Restaurants',
  'Bakeries & Sweets': 'Food & Restaurants',
  'Beauty, Hair & Wellness': 'Beauty & Hair',
  'Retail & Shopping': 'Retail',
  'Services & Professional': 'Professional Services',
  'Culture & Community': 'Arts & Culture',
  'Health & Beauty': 'Beauty & Hair',
};

// Businesses that fit better somewhere other than the default above.
const BUSINESS_OVERRIDES = {
  'Dudley Cosmetology University': 'Education',
  'Nur Aesthetics': 'Health & Wellness',
  'Allure Teeth Whitening': 'Health & Wellness',
  'Hypeclinic': 'Fashion & Clothing',
  'Standout Vintage': 'Fashion & Clothing',
  'Stitch, LLC': 'Fashion & Clothing',
  'African American Art & More': 'Arts & Culture',
  'Skymount Studios': 'Music',
};

export const fixBusinessCategories = async () => {
  try {
    const legacyNames = Object.keys(LEGACY_CATEGORY_MAP);
    let updated = 0;

    for (const [name, category] of Object.entries(BUSINESS_OVERRIDES)) {
      if (!isValidCategory(category)) throw new Error(`Unknown category "${category}"`);
      const result = await pool.query(
        'UPDATE businesses SET category = $1 WHERE name = $2 AND category = ANY($3)',
        [category, name, legacyNames]
      );
      updated += result.rowCount;
    }

    for (const [oldName, newName] of Object.entries(LEGACY_CATEGORY_MAP)) {
      if (!isValidCategory(newName)) throw new Error(`Unknown category "${newName}"`);
      const result = await pool.query(
        'UPDATE businesses SET category = $1 WHERE category = $2',
        [newName, oldName]
      );
      updated += result.rowCount;
    }

    console.log(`✓ Business categories checked (${updated} updated)`);
  } catch (error) {
    console.error('Error fixing business categories:', error);
  }
};

export default fixBusinessCategories;
