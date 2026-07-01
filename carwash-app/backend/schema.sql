-- ============================================================
-- Car Wash Finder — PostgreSQL schema
-- Run once against your local Postgres database, e.g.:
--   createdb carwash
--   psql -U postgres -d carwash -f schema.sql
--   npm run seed
-- ============================================================

DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS addon_services CASCADE;
DROP TABLE IF EXISTS payment_methods CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS offers CASCADE;
DROP TABLE IF EXISTS car_washes CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash VARCHAR(200) NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  nickname VARCHAR(80),
  make VARCHAR(60),
  model VARCHAR(60),
  plate VARCHAR(20),
  vehicle_type VARCHAR(20) NOT NULL -- sedan | suv | truck | van | motorcycle
);

-- service_type: 'location' (fixed shop) | 'home-service' (comes to your house)
--             | 'motorcycle-service' (mobile motorcycle/bike wash)
CREATE TABLE car_washes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  service_type VARCHAR(24) NOT NULL DEFAULT 'location',
  location VARCHAR(160),
  address VARCHAR(200),
  distance_km NUMERIC(4,1) DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 4.5,
  review_count INTEGER DEFAULT 0,
  wait_time_minutes INTEGER DEFAULT 15,
  exterior_price NUMERIC(6,2) NOT NULL,
  full_wash_addon NUMERIC(6,2) NOT NULL DEFAULT 0, -- extra cost of Exterior+Interior over Exterior
  concurrent_slots INTEGER DEFAULT 2,               -- how many bookings share one time slot
  slot_interval_minutes INTEGER DEFAULT 15,
  service_radius_km NUMERIC(4,1),                   -- for mobile services only
  image_url TEXT,
  description TEXT
);

CREATE TABLE addon_services (
  id SERIAL PRIMARY KEY,
  car_wash_id INTEGER REFERENCES car_washes(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  price NUMERIC(6,2) NOT NULL,
  applies_to VARCHAR(20) DEFAULT 'both' -- 'exterior' | 'full' | 'both'
);

CREATE TABLE offers (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(40) DEFAULT 'fa-gift',
  discount_text VARCHAR(60),
  scope VARCHAR(20) NOT NULL DEFAULT 'app-only', -- 'app-only' | 'nationwide'
  expires_at DATE
);

CREATE TABLE payment_methods (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL, -- 'visa' | 'mastercard' | 'amex' | 'discover' | 'apple-pay'
  last4 VARCHAR(4),
  label VARCHAR(80),
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  booking_ref VARCHAR(20) UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  car_wash_id INTEGER REFERENCES car_washes(id),
  vehicle_id INTEGER REFERENCES vehicles(id),
  wash_type VARCHAR(20) NOT NULL, -- 'exterior' | 'full'
  addons JSONB DEFAULT '[]',      -- [{ "id":1, "name":"Wax Coating", "price":7 }]
  booking_date DATE NOT NULL,
  booking_time VARCHAR(10) NOT NULL, -- '09:15'
  base_price NUMERIC(6,2) NOT NULL,
  addons_price NUMERIC(6,2) NOT NULL DEFAULT 0,
  tax NUMERIC(6,2) NOT NULL DEFAULT 0,
  total_price NUMERIC(6,2) NOT NULL,
  payment_method_id INTEGER REFERENCES payment_methods(id),
  address TEXT, -- required for home-service / motorcycle-service bookings
  special_requests TEXT,
  status VARCHAR(20) DEFAULT 'confirmed', -- confirmed | completed | cancelled
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_carwash_date ON bookings(car_wash_id, booking_date);
CREATE INDEX idx_addons_carwash ON addon_services(car_wash_id);
CREATE INDEX idx_vehicles_user ON vehicles(user_id);

-- Seed data lives in seed.js (run `npm run seed` after this file).
