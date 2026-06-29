const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});

async function checkSchema() {
    try {
        console.log("Checking budgets table columns...");
        const { rows: budgetCols } = await pool.query(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'budgets'"
        );
        console.log("Budgets columns:", budgetCols);

        console.log("\nChecking dues table columns...");
        const { rows: dueCols } = await pool.query(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'dues'"
        );
        console.log("Dues columns:", dueCols);

        console.log("\nChecking notifications table columns...");
        const { rows: notifCols } = await pool.query(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'notifications'"
        );
        console.log("Notifications columns:", notifCols);

    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        await pool.end();
    }
}

checkSchema();
