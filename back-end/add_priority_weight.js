require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

async function run() {
    try {
        console.log("Adding priority_weight to savings_goals...");
        await pool.query(`
            ALTER TABLE savings_goals 
            ADD COLUMN IF NOT EXISTS priority_weight INTEGER DEFAULT 100;
        `);
        console.log("Column priority_weight added successfully!");
    } catch (err) {
        console.error("Error updating table:", err);
    } finally {
        await pool.end();
    }
}

run();
