require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

async function run() {
    try {
        const { rows: users } = await pool.query("SELECT * FROM users WHERE email = 'p.v.s.r.s.himakar@gmail.com'");
        const userId = users[0].id;
        
        const { rows: budgets } = await pool.query("SELECT amount FROM budgets WHERE user_id = $1 LIMIT 1", [userId]);
        console.log("Budget amount:", budgets[0]?.amount);
        
        const { rows: transactions } = await pool.query("SELECT amount FROM transactions WHERE user_id = $1 LIMIT 1", [userId]);
        console.log("Transaction amount:", transactions[0]?.amount);

        const { rows: contributions } = await pool.query("SELECT amount FROM savings_contributions WHERE user_id = $1 LIMIT 1", [userId]);
        console.log("Contribution amount:", contributions[0]?.amount);
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

run();
