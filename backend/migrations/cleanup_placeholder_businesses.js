import pool from '../config/db.js';
import { SEED_BUSINESSES } from '../config/schema.js';
import { GREENSBORO_BUSINESSES } from './seed_greensboro_businesses.js';

// One-time cleanup for databases seeded before the Dec 2026 seed-data fix.
//
// Rows are matched on BOTH the old name and the old address, and only rows
// with no business owner (i.e. rows the seed created) are touched, so a real
// owner's listing is never changed or deleted.
//
// - REMOVED: fictional listings (555 phone numbers), listings that could not
//   be verified, and businesses that have since closed. These rows are DELETED,
//   along with their reviews/favorites.
// - CORRECTED: real businesses whose old seed row had a wrong address, name,
//   phone or placeholder coordinates. These rows are UPDATED in place so their
//   reviews and favorites are kept.
//
// Safe to run on every boot: once fixed, the old name+address(+latitude) no longer match.

const REMOVED = [
  ['Natural Hair Studio', '1624 Spring Garden Street'],
  ['Black Books Boutique', '345 S Battleground Avenue'],
  ['Community Tech Solutions', '1200 W Market Street'],
  ['Unity Coffee House', '1004 Gate City Boulevard'],
  ['The Fit Collective', '2500 Battleground Avenue'],
  ['Threads & Style', '500 Elm Street'],
  ['Wellness Haven', '1800 Spring Garden Street'],
  ['Harmony Music Studio', '1050 North Street'],
  ['Wanderlust Travel Agency', '800 W Main Street'],
  ['Education First Tutoring', '1350 N Elm Street'],
  ['King-Queen Haitian Cuisine', '1800 Spring Garden St'],
  ["AJ's Cheesecakes", '414 E Market St'],
  ['Allure Teeth Whitening', '121 S Elm St, Ste D'],
  ['African American Art & More', '410 S Elm St'],
  ['Sharpe Pursuits Incorporated (SP3)', '500 S Elm St'],
  ['Monte Edwards Group (MEG), LLC', '502 S Elm St'],
  ['Keith Law & Associates', '100 S Elm St'],
  ['Songbirds Bridal & Consignment', '5705 Inman Rd'],
  // Marked permanently closed on Google, Dec 2026.
  ["Dame's Chicken & Waffles", '301 Martin Luther King Jr Dr'],
  ["'Cille & 'Scoe", '312 S Elm St'],
  ['Something BARowed Candy Bar Stations', '412 E Market St'],
  ['Dudley Cosmetology University', '519 S Elm St'],
  // Greensboro location closed, per Jai, Dec 2026.
  ['A’leurer', '1500 Mill St, Ste 101'],
];

// [old name, old address, current seed name, old placeholder latitude]
// The old latitude makes each update run only once, so later admin edits are never overwritten.
const CORRECTED = [
  ["Funderburk's Cafe & Catering", '104 W Gate City Blvd', "Funderburk's Cafe & Catering", 36.0627],
  ["Kim's Kafe", '2101 Phillips Ave', "Kim's Kafe", 36.0992],
  ['Cure Waterless Nail Spa', '304 State St', 'Cure Waterless Nail Spa', 36.0865],
  ['Madd Fitness Studio', '3826 N Elm St', 'MaddFitness Studio', 36.1301],
  ['Bump Baby Bliss', '1008 Summit Ave', 'Bump.Baby.Bliss. Doula, Counseling & Ultrasound Studio', 36.0859],
  ['The New Summit Cafe', '1050 Summit Ave', 'The New Summit Cafe', 36.0892],
  ['Gillespie Grill', '601 Milner Dr', 'Gillespie Grill', 36.0745],
  ['Hickory Tree BBQ', '2804 Randleman Rd', 'Hickory Tree BBQ', 36.0512],
  ['Boss Hog Bar-B-Que', '2314 E Bessemer Ave', 'Boss Hog Bar-B-Que', 36.0634],
  ['Luxe Soulfood and Cocktails', '403 N Elm St', 'Luxe Soulfood and Cocktails', 36.0721],
  ['Calypso Mama Caribbean Cafe', '1600 Phillips Ave', 'Calypso Mama Caribbean Cafe', 36.0876],
  ['House Divided Bottles and Taps', '616 Dolley Madison Rd', 'House Divided Bottles and Taps', 36.1145],
  ['Savor the Moment Bakery', '124 N Davie St', 'Savor the Moment Bakery', 36.0721],
  ['Shear Passion Hair Studio', '710 W Market St', 'Shear Passion Hair Studio', 36.0634],
  ["The Queen's Royal Beauty Bar", '315 E Market St', "The Queen's Royal Beauty Bar", 36.0662],
  ['Salon Crie: A Textured Hair Salon', '217 Summit Ave', 'Salon Crie: A Textured Hair Salon', 36.0892],
  ['La Facial Hair & Nail Salon', '424 E Market St', 'La Facial Hair & Nail Salon', 36.0658],
  ['Nur Aesthetics', '405 Battleground Ave, Ste 105', 'Nur Aesthetics', 36.1089],
  ['The Black Belt Soap Company', '416 E Market St', 'The Black Belt Soap Company', 36.0657],
  ['Hypeclinic', '300 S Elm St', 'Hypeclinic', 36.0634],
  ['Standout Vintage', '536 S Elm St', 'Standout Vintage', 36.0614],
  ['Stitch, LLC', '420 S Elm St', 'Stitch, LLC', 36.0624],
  ['Skymount Studios', '205 S Lyndon St', 'Skymount Studios', 36.0656],
  ['Magnolia House', '442 Gorrell St', 'The Historic Magnolia House', 36.0989],
  ['International Civil Rights Center & Museum', '134 S Elm St', 'International Civil Rights Center & Museum', 36.0634],
];

const FIELDS = ['name', 'category', 'description', 'address', 'city', 'state', 'zip_code', 'phone',
  'email', 'website', 'hours', 'latitude', 'longitude', 'image_url', 'community_tags'];

export const cleanupPlaceholderBusinesses = async () => {
  try {
    const seedByName = new Map(
      [...SEED_BUSINESSES, ...GREENSBORO_BUSINESSES].map(b => [b.name, b])
    );

    let removed = 0;
    for (const [name, address] of REMOVED) {
      const res = await pool.query(
        'DELETE FROM businesses WHERE name = $1 AND address = $2 AND business_owner_id IS NULL',
        [name, address]
      );
      removed += res.rowCount;
    }

    let corrected = 0;
    for (const [oldName, oldAddress, newName, oldLat] of CORRECTED) {
      const seed = seedByName.get(newName);
      if (!seed) throw new Error(`Cleanup: no seed entry named "${newName}"`);
      const sets = FIELDS.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const values = FIELDS.map(f => seed[f] ?? null);
      const res = await pool.query(
        `UPDATE businesses SET ${sets}, updated_at = CURRENT_TIMESTAMP
         WHERE name = $${FIELDS.length + 1} AND address = $${FIELDS.length + 2} AND latitude = $${FIELDS.length + 3}
           AND business_owner_id IS NULL`,
        [...values, oldName, oldAddress, oldLat]
      );
      corrected += res.rowCount;
    }

    if (removed || corrected) {
      console.log(`✓ Placeholder cleanup: removed ${removed}, corrected ${corrected} seeded businesses`);
    }
  } catch (error) {
    console.error('Error cleaning up placeholder businesses:', error);
  }
};
