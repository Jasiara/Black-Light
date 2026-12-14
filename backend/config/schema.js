import pool from '../config/db.js';

export const createTables = async () => {
  try {
    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        user_type VARCHAR(50) DEFAULT 'customer',
        is_admin BOOLEAN DEFAULT FALSE,
        recovery_pin VARCHAR(6),
        interests JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Businesses table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS businesses (
        id SERIAL PRIMARY KEY,
        business_owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT,
        address VARCHAR(500) NOT NULL,
        city VARCHAR(100) NOT NULL,
        state VARCHAR(50),
        zip_code VARCHAR(20),
        phone VARCHAR(50),
        email VARCHAR(255),
        website VARCHAR(500),
        hours JSONB,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Reviews table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Favorites table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, business_id)
      );
    `);

    console.log('All tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
  }
};

export const seedDatabase = async () => {
  try {
    // Clear existing data to reseed
    await pool.query('TRUNCATE TABLE favorites CASCADE');
    await pool.query('TRUNCATE TABLE reviews CASCADE');
    await pool.query('TRUNCATE TABLE businesses CASCADE');

    // Seed sample businesses
    // Seed businesses: real Black-owned Greensboro businesses.
    // Addresses/phones/websites checked Dec 2026 against Visit Greensboro and
    // Downtown Greensboro Inc. listings; coordinates from the US Census geocoder.
    // Fields left null were not found in a reliable source. Entries marked
    // UNVERIFIED need a manual check.
    const sampleBusinesses = [
      {
        name: "A’leurer",
        category: "Food & Restaurants",
        description: "Southern soul food with a modern twist",
        address: "1500 Mill St, Ste 101",
        city: "Greensboro",
        state: "NC",
        zip_code: "27408",
        phone: "(336) 285-6600",
        email: null,
        website: "https://www.aleurer.com",
        hours: null,
        latitude: 36.088573,
        longitude: -79.811607,
        image_url: "https://images.getbento.com/accounts/5e2117ff0786fd83b402ab9526b6eeaa/media/images/95111Main_Logo.png?w=1200&fit=fill&auto=compress,format&cs=origin&h=600&bg=1C194F&pad=100",
        community_tags: JSON.stringify(["Family-Owned"])
      },
      {
        name: "Funderburk's Cafe & Catering",
        category: "Food & Restaurants",
        description: "Classic soul food including fried fish, chicken, rice and gravy, and fried okra",
        address: "2714-D N Church St",
        city: "Greensboro",
        state: "NC",
        zip_code: "27405",
        phone: "(336) 676-5917",
        email: null,
        website: "http://www.funderburkssoulfood.biz",
        hours: null,
        latitude: 36.112868,
        longitude: -79.781224,
        image_url: "https://menufyproduction.imgix.net/637237694873603286+191868.png?auto=compress,format&h=1080&w=1920&fit=max",
        community_tags: JSON.stringify(["Family-Owned"])
      },
      // UNVERIFIED: Address/phone from one directory listing only (frankiapp); old seed had 2101 Phillips Ave. Verify current location.
      {
        name: "Kim's Kafe",
        category: "Food & Restaurants",
        description: "Family-owned soul food spot known for hearty plates and desserts",
        address: "435 Dolley Madison Rd, Ste B",
        city: "Greensboro",
        state: "NC",
        zip_code: "27410",
        phone: "(336) 549-9222",
        email: null,
        website: "https://www.instagram.com/kimskafeandcatering/",
        hours: null,
        latitude: 36.085705,
        longitude: -79.885583,
        image_url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLDGam_ZVPEzCIyyJRoRzyry4l8Q5UmftC3w&s",
        community_tags: JSON.stringify(["Family-Owned", "Kid-Friendly"])
      },
      {
        name: "Cure Waterless Nail Spa",
        category: "Health & Wellness",
        description: "Eco-friendly nail salon offering waterless manicures and pedicures",
        address: "2005 Yanceyville St, Ste 106",
        city: "Greensboro",
        state: "NC",
        zip_code: "27405",
        phone: "(336) 810-2873",
        email: null,
        website: "http://curewaterlessnailspa.com",
        hours: null,
        latitude: 36.097707,
        longitude: -79.775839,
        image_url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHW5yIJfhD9Q9oMUQ9Jc00Cx3ZtAOxty1VDw&s",
        community_tags: JSON.stringify(["Women-Owned"])
      },
      // UNVERIFIED: Address from NC A&T Register article; phone not found. ZIP inferred from street.
      {
        name: "MaddFitness Studio",
        category: "Sports & Fitness",
        description: "Fitness studio founded by Charity Maddox offering group workouts and personal training",
        address: "1109 Coliseum Blvd",
        city: "Greensboro",
        state: "NC",
        zip_code: "27403",
        phone: null,
        email: null,
        website: "https://www.maddfitnessstudio.com",
        hours: null,
        latitude: 36.059342,
        longitude: -79.823518,
        image_url: "https://cdn.prod.website-files.com/68f79419afd4ee91b277a5f0/68fb9fb230c41aba0c1aeffd_Homepage%20at%20MaddFitness%20Studio.webp",
        community_tags: JSON.stringify(["Women-Owned"])
      },
      // UNVERIFIED: UNCERTAIN: address from MapQuest only; could not confirm it is still open or that it is Black-owned. Consider removing.
      {
        name: "Songbirds Bridal, Formal & Consignments",
        category: "Fashion & Clothing",
        description: "Bridal boutique offering new and consigned gowns and formalwear",
        address: "2610 Lawndale Dr",
        city: "Greensboro",
        state: "NC",
        zip_code: "27408",
        phone: null,
        email: null,
        website: null,
        hours: null,
        latitude: 36.102695,
        longitude: -79.819012,
        image_url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGQHRnQ8Iw4WoKvEVpASUKZezcLtVftToNNw&s",
        community_tags: JSON.stringify(["Women-Owned"])
      },
      {
        name: "Bump.Baby.Bliss. Doula, Counseling & Ultrasound Studio",
        category: "Health & Wellness",
        description: "Greensboro's first Black-owned ultrasound studio, offering pre- and postpartum care, doula support, and counseling",
        address: "331 Martin Luther King Jr Dr",
        city: "Greensboro",
        state: "NC",
        zip_code: "27406",
        phone: null,
        email: null,
        website: "https://bumpbabybliss.com",
        hours: null,
        latitude: 36.065986,
        longitude: -79.787493,
        image_url: "https://static.wixstatic.com/media/3cdcf3_7951d1e6c6ff485d9b5df0e32c569d2b~mv2.jpg/v1/fill/w_2158,h_1257,al_c/3cdcf3_7951d1e6c6ff485d9b5df0e32c569d2b~mv2.jpg",
        community_tags: JSON.stringify(["Women-Owned", "Kid-Friendly"])
      },
      {
        name: "Bee Flawless Salon & Hair Boutique",
        category: "Beauty & Hair",
        description: "Hair salon offering styling, color, extensions, braiding, and custom wigs",
        address: "211 E Lewis St, Ste A",
        city: "Greensboro",
        state: "NC",
        zip_code: "27406",
        phone: null,
        email: null,
        website: "https://beeflawless.com",
        hours: null,
        latitude: 36.065891,
        longitude: -79.788595,
        image_url: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400",
        community_tags: JSON.stringify(["Women-Owned"])
      },
      {
        name: "Manna Hair Sanctuary",
        category: "Beauty & Hair",
        description: "Family salon for silk presses, locs, perms, and natural styles",
        address: "106 E Washington St",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://mannahairsanctuary.glossgenius.com",
        hours: null,
        latitude: 36.070157,
        longitude: -79.790322,
        image_url: "https://images.unsplash.com/photo-1522336572468-37505b721b11?w=400&h=300&fit=crop",
        community_tags: JSON.stringify(["Kid-Friendly"])
      },
      {
        name: "Little Poli's Playroom & Boutique",
        category: "Retail",
        description: "Play space for children up to age 6 plus a children’s clothing boutique",
        address: "227 S Elm St, Ste A",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://littlepolisplay.com",
        hours: null,
        latitude: 36.071143,
        longitude: -79.790315,
        image_url: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400",
        community_tags: JSON.stringify(["Kid-Friendly"])
      },
      {
        name: "Ethos: Digital Media Lounge",
        category: "Technology",
        description: "Workspace with digital media workstations and lounge areas for creators",
        address: "315 Spring Garden St, Unit 1D",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://ethosdigitalmediagso.com",
        hours: null,
        latitude: 36.067358,
        longitude: -79.793468,
        image_url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400",
        community_tags: JSON.stringify([])
      },
      {
        name: "The Pines",
        category: "Food & Restaurants",
        description: "Casual café in Renaissance Plaza serving breakfast and lunch",
        address: "230 N Elm St",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://the-pinesnc-greensboro.cloveronline.com",
        hours: null,
        latitude: 36.073907,
        longitude: -79.790108,
        image_url: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400",
        community_tags: JSON.stringify([])
      },
      {
        name: "Embodhi Yoga Studio",
        category: "Sports & Fitness",
        description: "Heated power yoga studio downtown",
        address: "224 Commerce Pl, Ste C",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://embodhiyogastudios.com",
        hours: null,
        latitude: 36.074399,
        longitude: -79.792429,
        image_url: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400",
        community_tags: JSON.stringify([])
      },
      {
        name: "Piedmont Tailors",
        category: "Fashion & Clothing",
        description: "Alterations, repairs, and custom tailoring",
        address: "115 W McGee St",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: null,
        hours: null,
        latitude: 36.068395,
        longitude: -79.790841,
        image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
        community_tags: JSON.stringify([])
      },
      {
        name: "Lucid Wellness Spa",
        category: "Health & Wellness",
        description: "Skincare clinic and spa",
        address: "405 Blandwood Ave",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://lucidwellnessspa.com",
        hours: null,
        latitude: 36.069025,
        longitude: -79.795173,
        image_url: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=300&fit=crop",
        community_tags: JSON.stringify([])
      },
      {
        name: "Still Shots Photography",
        category: "Arts & Culture",
        description: "Portrait, wedding, and engagement photography",
        address: "301 S Greene St, Ste 120",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://stillshotsphotography.com",
        hours: null,
        latitude: 36.070207,
        longitude: -79.791646,
        image_url: "https://images.unsplash.com/photo-1579783902614-e3fb5141b0cb?w=400&h=300&fit=crop",
        community_tags: JSON.stringify([])
      },
      {
        name: "Progressing through Therapy, PLLC",
        category: "Health & Wellness",
        description: "Trauma-informed mental health counseling",
        address: "418 S Eugene Ct",
        city: "Greensboro",
        state: "NC",
        zip_code: "27401",
        phone: null,
        email: null,
        website: "https://progressingthroughtherapy.com",
        hours: null,
        latitude: 36.068312,
        longitude: -79.794362,
        image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
        community_tags: JSON.stringify([])
      }
    ];

    for (const business of sampleBusinesses) {
      await pool.query(
        `INSERT INTO businesses (name, category, description, address, city, state, zip_code, phone, email, website, hours, latitude, longitude, image_url, community_tags)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [
          business.name,
          business.category,
          business.description,
          business.address,
          business.city,
          business.state,
          business.zip_code,
          business.phone,
          business.email,
          business.website,
          business.hours,
          business.latitude,
          business.longitude,
          business.image_url,
          business.community_tags || JSON.stringify([])
        ]
      );
    }

    // Seed admin user
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.default.hash('Admin123', 10);
    await pool.query(
      `INSERT INTO users (email, password, name, is_admin)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      ['admin@blacklight.com', hashedPassword, 'Admin User', true]
    );

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
