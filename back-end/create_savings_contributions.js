require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

async function run() {
    try {
        console.log("Creating savings_contributions table...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS savings_contributions (
                id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                goal_id UUID REFERENCES savings_goals(id) ON DELETE CASCADE NOT NULL,
                user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
                amount NUMERIC NOT NULL,
                date TIMESTAMPTZ DEFAULT NOW(),
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
            CREATE INDEX IF NOT EXISTS idx_savings_contributions_user_id ON savings_contributions(user_id);
            CREATE INDEX IF NOT EXISTS idx_savings_contributions_goal_id ON savings_contributions(goal_id);
        `);
        console.log("Table created successfully!");
    } catch (err) {
        console.error("Error creating table:", err);
    } finally {
        await pool.end();
    }
}

run();
