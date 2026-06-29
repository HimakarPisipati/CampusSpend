const { Client } = require('pg');
require('dotenv').config();

async function updateDatabase() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("Connected to database.");

        // Add budget_model column if it doesn't exist
        await client.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS budget_model TEXT DEFAULT 'old' 
            CHECK (budget_model IN ('old', 'new'));
        `);
        console.log("Column 'budget_model' added or already exists.");

        // Also ensure it's not null for existing users
        await client.query(`
            UPDATE users SET budget_model = 'old' WHERE budget_model IS NULL;
        `);
        console.log("Ensured existing users have a default budget_model.");

    } catch (err) {
        console.error("Error updating database:", err.message);
    } finally {
        await client.end();
    }
}

updateDatabase();
