const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

// Test connection on startup
pool.query("SELECT NOW()")
    .then(() => console.log("✅ PostgreSQL connected"))
    .catch((err) => console.error("❌ PostgreSQL connection error:", err.message));

/**
 * Execute a parameterized SQL query.
 * Usage: const { rows } = await db.query("SELECT * FROM users WHERE id = $1", [userId]);
 */
module.exports = {
    query: (text, params) => pool.query(text, params),
    pool,
};
