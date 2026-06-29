const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
});

async function checkRemindersTable() {
    try {
        console.log("Checking reminders table columns...");
        const { rows: columns } = await pool.query(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'reminders'"
        );
        console.log("Reminders columns:", columns);

        if (columns.length === 0) {
            console.log("❌ Reminders table DOES NOT EXIST!");
        }

    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        await pool.end();
    }
}

checkRemindersTable();
