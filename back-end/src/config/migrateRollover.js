require("dotenv").config();
const db = require("./src/config/db");

async function migrateRollover() {
  console.log("⚡ [Migration] Checking and creating budget rollover tables & columns...");
  try {
    // 1. Add is_primary and is_completed to savings_goals if not present
    await db.query(`
      ALTER TABLE savings_goals 
      ADD COLUMN IF NOT EXISTS is_primary BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS is_completed BOOLEAN DEFAULT FALSE;
    `);

    // 2. Create budget_rollover_logs table to track and prevent duplicate rollovers per month
    await db.query(`
      CREATE TABLE IF NOT EXISTS budget_rollover_logs (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
        goal_id UUID REFERENCES savings_goals(id) ON DELETE SET NULL,
        amount NUMERIC NOT NULL,
        cycle_month TEXT NOT NULL,
        status TEXT DEFAULT 'completed',
        executed_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, cycle_month)
      );
    `);

    console.log("✅ [Migration] Budget rollover tables and columns verified successfully!");
  } catch (err) {
    console.error("❌ [Migration] Error creating rollover tables:", err.message);
  }
}

module.exports = migrateRollover;
if (require.main === module) {
  migrateRollover().then(() => process.exit(0)).catch(() => process.exit(1));
}
