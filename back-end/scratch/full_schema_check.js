const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});

async function checkSchema() {
    try {
        const tables = ['users', 'transactions', 'budgets', 'savings_goals', 'dues', 'salary_entries', 'notifications', 'reminders'];
        for (const table of tables) {
            console.log(`--- Table: ${table} ---`);
            const { rows } = await pool.query(
                "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1",
                [table]
            );
            console.log(rows);
            console.log("");
        }
    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        await pool.end();
    }
}

checkSchema();
