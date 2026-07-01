const { Pool } = require("pg");
// Note: no dotenv dependency — set these as real environment variables
// (e.g. `DB_PASSWORD=yourpass node server.js`) or edit the defaults below.

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "carwash",
  password: process.env.DB_PASSWORD || "",
  port: process.env.DB_PORT || 5432
});

module.exports = pool;
