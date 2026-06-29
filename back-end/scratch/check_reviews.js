const db = require("../src/config/db");

async function checkReviews() {
    try {
        const { rows } = await db.query("SELECT * FROM reviews LIMIT 1");
        console.log("Reviews columns:", Object.keys(rows[0] || {}));
    } catch (err) {
        console.error("DB Error:", err.message);
    } finally {
        process.exit();
    }
}

checkReviews();
