<<<<<<< HEAD
const db = require("./src/config/db");

async function checkTable() {
    try {
        const { rows } = await db.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = 'reviews'
            );
        `);
        console.log("Reviews table exists:", rows[0].exists);
        process.exit(0);
    } catch (err) {
        console.error("Error checking table:", err.message);
        process.exit(1);
    }
}

checkTable();
=======
require('dotenv').config(); const { Client } = require('pg'); const client = new Client({ connectionString: process.env.DATABASE_URL }); client.connect().then(() => client.query('SELECT column_name FROM information_schema.columns WHERE table_name = ''dues''')).then(res => { console.log(res.rows); client.end(); }).catch(console.error);
>>>>>>> 97d4035 (Fix AI scanning, routes, and mobile connectivity)
