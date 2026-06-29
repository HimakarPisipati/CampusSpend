require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

async function migrate() {
    try {
        await pool.query("ALTER TABLE users ADD COLUMN data_storage_preference VARCHAR(20) DEFAULT 'local';");
        console.log("Migration successful: added data_storage_preference to users");
    } catch (err) {
        if (err.code === '42701') {
            console.log("Column already exists. Skipping.");
        } else {
            console.error("Migration failed:", err);
        }
    } finally {
        await pool.end();
    }
}

migrate();
