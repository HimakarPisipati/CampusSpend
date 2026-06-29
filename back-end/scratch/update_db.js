const db = require("../src/config/db");

async function updateDb() {
  try {
    console.log("Adding budget_model column to users table...");
    await db.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS budget_model VARCHAR(20) DEFAULT 'old';");
    console.log("✅ Column added or already exists.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error updating database:", err.message);
    process.exit(1);
  }
}

updateDb();
