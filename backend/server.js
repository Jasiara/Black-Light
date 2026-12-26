import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createTables, seedDatabase } from './config/schema.js';
import { addInterestsColumn } from './migrations/add_interests_column.js';
import addUserTypeColumn from './migrations/add_user_type_column.js';
import addBusinessOwnerIdColumn from './migrations/add_business_owner_id_column.js';
import addCommunityTagsColumn from './migrations/add_community_tags_column.js';
import expandImageUrlColumn from './migrations/expand_image_url_column.js';
import addBusinessPhotosTable from './migrations/add_business_photos_table.js';
import addBusinessEventsTable from './migrations/add_business_events_table.js';

// Import routes
import authRoutes from './routes/auth.js';
import businessRoutes from './routes/businesses.js';
import reviewRoutes from './routes/reviews.js';
import favoriteRoutes from './routes/favorites.js';
import adminRoutes from './routes/admin.js';
import photoRoutes from './routes/photos.js';
import analyticsRoutes from './routes/analytics.js';
import { seedGreensboroBusinesses } from './migrations/seed_greensboro_businesses.js';
import { cleanupPlaceholderBusinesses } from './migrations/cleanup_placeholder_businesses.js';
import { fixBusinessCategories } from './migrations/fix_business_categories.js';
import { backfillSeedDetails } from './migrations/backfill_seed_details.js';
import addAdminSecurityTables from './migrations/add_admin_security_tables.js';
import { applyTwoFactorReset } from './migrations/apply_two_factor_reset.js';
import { syncAdminAccount } from './migrations/sync_admin_account.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Initialize database
(async () => {
  await createTables();
  await addInterestsColumn();
  await addUserTypeColumn();
  await addBusinessOwnerIdColumn();
  await addCommunityTagsColumn();
  await expandImageUrlColumn();
  await addBusinessPhotosTable();
  await addBusinessEventsTable();
  await addAdminSecurityTables();
  await applyTwoFactorReset();
  await syncAdminAccount();
  await cleanupPlaceholderBusinesses();
  await seedDatabase();
  await seedGreensboroBusinesses();
  await fixBusinessCategories();
  await backfillSeedDetails();
})();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/analytics', analyticsRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Black Light API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (protected)'
      },
      businesses: {
        getAll: 'GET /api/businesses',
        getFeatured: 'GET /api/businesses/featured',
        getById: 'GET /api/businesses/:id',
        create: 'POST /api/businesses (protected)',
        update: 'PUT /api/businesses/:id (protected)',
        delete: 'DELETE /api/businesses/:id (protected)'
      },
      reviews: {
        getByBusiness: 'GET /api/reviews/business/:businessId',
        create: 'POST /api/reviews (protected)',
        delete: 'DELETE /api/reviews/:id (protected)'
      },
      favorites: {
        getAll: 'GET /api/favorites (protected)',
        add: 'POST /api/favorites (protected)',
        remove: 'DELETE /api/favorites/:businessId (protected)'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}`);
});
