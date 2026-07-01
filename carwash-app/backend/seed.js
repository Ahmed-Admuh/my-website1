const bcrypt = require("bcrypt");
const pool = require("./db");

async function seed() {
  console.log("Seeding database...");

  // ---------- Demo user ----------
  const demoPasswordHash = await bcrypt.hash("demo1234", 10);
  const demoUser = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ('Demo User', 'demo@carwash.app', $1)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [demoPasswordHash]
  );
  const demoUserId = demoUser.rows[0].id;

  await pool.query(`DELETE FROM vehicles WHERE user_id = $1`, [demoUserId]);
  await pool.query(
    `INSERT INTO vehicles (user_id, nickname, make, model, plate, vehicle_type)
     VALUES ($1,'My Camry','Toyota','Camry','ABC-1234','sedan'),
            ($1,'Work Truck','Ford','F-150','XYZ-5678','truck')`,
    [demoUserId]
  );

  await pool.query(`DELETE FROM payment_methods WHERE user_id = $1`, [demoUserId]);
  await pool.query(
    `INSERT INTO payment_methods (user_id, type, last4, label, is_default)
     VALUES ($1,'visa','1234','Visa •••• 1234', true),
            ($1,'mastercard','5678','Mastercard •••• 5678', false),
            ($1,'apple-pay',NULL,'Apple Pay', false)`,
    [demoUserId]
  );

  // ---------- Car washes: fixed locations ----------
  await pool.query("DELETE FROM car_washes");
  const locations = [
    ["Sparkle Auto Wash", "location", "Downtown", "142 Main St", 2.8, 4.5, 142, 15, 15.00, 8.00, 2, 15,
     "https://images.unsplash.com/photo-1750492960736-6ef3f76d6c95?fm=jpg&q=80&w=1200&auto=format&fit=crop"],
    ["SuperClean Express", "location", "Burnaby", "88 Kingsway Ave", 4.3, 4.2, 87, 5, 10.00, 6.00, 2, 15,
     "https://images.unsplash.com/photo-1762933855598-273a51b47649?fm=jpg&q=80&w=1200&auto=format&fit=crop"],
    ["EcoWash", "location", "Richmond", "5 Garden City Rd", 3.1, 4.7, 203, 25, 18.00, 9.00, 2, 15,
     "https://images.pexels.com/photos/5233285/pexels-photo-5233285.jpeg?auto=compress&cs=tinysrgb&w=1200"],
    ["FastShine", "location", "Surrey", "220 King George Blvd", 5.7, 4.0, 64, 10, 12.00, 7.00, 2, 15,
     "https://images.unsplash.com/photo-1750492960736-6ef3f76d6c95?fm=jpg&q=80&w=1200&auto=format&fit=crop"],
    ["Golden Touch", "location", "Vancouver", "900 Granville St", 1.5, 4.8, 311, 30, 25.00, 10.00, 2, 15,
     "https://images.pexels.com/photos/5233285/pexels-photo-5233285.jpeg?auto=compress&cs=tinysrgb&w=1200"],
    ["Quick N Clean", "location", "New West", "12 Columbia St", 6.2, 3.9, 41, 0, 8.00, 5.00, 2, 15,
     "https://images.unsplash.com/photo-1762933855598-273a51b47649?fm=jpg&q=80&w=1200&auto=format&fit=crop"]
  ];

  // ---------- Car washes: mobile services (come to you) ----------
  const mobileServices = [
    ["DriveClean Mobile Wash", "home-service", "Comes to your home", null, 0, 4.6, 58, 0, 22.00, 12.00, 1, 45, 15,
     "https://images.pexels.com/photos/6196223/pexels-photo-6196223.jpeg?auto=compress&cs=tinysrgb&w=1200",
     "A fully-equipped van comes to your driveway with its own water and power — perfect for busy schedules."],
    ["HomeShine On-Demand", "home-service", "Comes to your home", null, 0, 4.4, 33, 0, 20.00, 10.00, 1, 45, 10,
     "https://images.pexels.com/photos/6196223/pexels-photo-6196223.jpeg?auto=compress&cs=tinysrgb&w=1200",
     "Book a two-person detailing crew to your address. Great for apartments and offices with parking."],
    ["MotoShine On Wheels", "motorcycle-service", "Comes to your home", null, 0, 4.7, 46, 0, 12.00, 6.00, 1, 30, 12,
     "https://images.pexels.com/photos/20515049/pexels-photo-20515049.jpeg?auto=compress&cs=tinysrgb&w=1200",
     "Specialist motorcycle wash and chain care, delivered to your home or office parking spot."],
    ["BikeFresh Express", "motorcycle-service", "Comes to your home", null, 0, 4.3, 27, 0, 10.00, 5.00, 1, 30, 8,
     "https://images.pexels.com/photos/20515049/pexels-photo-20515049.jpeg?auto=compress&cs=tinysrgb&w=1200",
     "Fast, affordable motorcycle cleaning at your door — ideal for daily commuter bikes."]
  ];

  const insertedIds = {};

  for (const loc of locations) {
    const [name, serviceType, location, address, distance, rating, reviewCount, waitTime, extPrice, fullAddon, capacity, interval, imageUrl] = loc;
    const result = await pool.query(
      `INSERT INTO car_washes
        (name, service_type, location, address, distance_km, rating, review_count, wait_time_minutes,
         exterior_price, full_wash_addon, concurrent_slots, slot_interval_minutes, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id, name`,
      [name, serviceType, location, address, distance, rating, reviewCount, waitTime, extPrice, fullAddon, capacity, interval, imageUrl]
    );
    insertedIds[name] = result.rows[0].id;
  }

  for (const svc of mobileServices) {
    const [name, serviceType, location, address, distance, rating, reviewCount, waitTime, extPrice, fullAddon, capacity, interval, radius, imageUrl, description] = svc;
    const result = await pool.query(
      `INSERT INTO car_washes
        (name, service_type, location, address, distance_km, rating, review_count, wait_time_minutes,
         exterior_price, full_wash_addon, concurrent_slots, slot_interval_minutes, service_radius_km, image_url, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id, name`,
      [name, serviceType, location, address, distance, rating, reviewCount, waitTime, extPrice, fullAddon, capacity, interval, radius, imageUrl, description]
    );
    insertedIds[name] = result.rows[0].id;
  }

  // ---------- Add-on services ----------
  await pool.query("DELETE FROM addon_services");
  const carAddons = [
    { name: "Tire Shine", price: 3.00, appliesTo: "both" },
    { name: "Undercarriage Wash", price: 4.00, appliesTo: "both" },
    { name: "Wax Coating", price: 7.00, appliesTo: "both" },
    { name: "Headlight Restoration", price: 6.00, appliesTo: "both" },
    { name: "Engine Bay Clean", price: 8.00, appliesTo: "exterior" },
    { name: "Pet Hair Removal", price: 5.00, appliesTo: "full" }
  ];
  const motoAddons = [
    { name: "Chain Clean & Lube", price: 5.00, appliesTo: "both" },
    { name: "Wax Coating", price: 6.00, appliesTo: "both" },
    { name: "Chrome Polish", price: 4.00, appliesTo: "both" }
  ];

  for (const [name, id] of Object.entries(insertedIds)) {
    const isMoto = name.includes("Moto") || name.includes("Bike");
    const addonSet = isMoto ? motoAddons : carAddons;
    for (const addon of addonSet) {
      await pool.query(
        `INSERT INTO addon_services (car_wash_id, name, price, applies_to) VALUES ($1,$2,$3,$4)`,
        [id, addon.name, addon.price, addon.appliesTo]
      );
    }
  }

  // ---------- Offers ----------
  await pool.query("DELETE FROM offers");
  await pool.query(
    `INSERT INTO offers (title, description, icon, discount_text, scope, expires_at) VALUES
      ('20% Off New Users',
       'Get 20%% off your very first booking on Car Wash Finder — any location, any service type. Applied automatically at checkout on your first order.',
       'fa-gift', '20% OFF', 'app-only', CURRENT_DATE + INTERVAL '30 days'),
      ('Summer Deals',
       'Seasonal pricing on exterior washes at participating locations nationwide through the end of summer. Look for the Summer Deals badge on eligible car washes.',
       'fa-sun', 'Up to 15% OFF', 'nationwide', DATE '2026-08-31'),
      ('Loyalty Rewards',
       'Earn 1 point for every dollar you spend. Reach 100 points and redeem them for a free Exterior Wash at any participating location. Points never expire.',
       'fa-crown', 'Earn as you go', 'app-only', NULL),
      ('Free Wax Upgrade',
       'Book a Premium Detail or Deluxe Service package this week and we will add a Wax Coating upgrade at no extra charge.',
       'fa-spa', 'Free upgrade', 'app-only', CURRENT_DATE + INTERVAL '14 days'),
      ('Group Discount',
       'Booking 3 or more vehicles for the same day and location? Get 15%% off the entire group booking. Applies to both fixed locations and mobile services nationwide.',
       'fa-user-friends', '15% OFF', 'nationwide', NULL)`
  );

  console.log("Seed complete.");
  console.log("Demo login: demo@carwash.app / demo1234");
  await pool.end();
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
