const db = require("./src/config/db");

async function migrate() {
    try {
        console.log("Starting migration...");

        // 1. Add country and currency to users
        await db.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'India',
            ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'INR'
        `);
        console.log("✅ Added country and currency columns to users table");

        // 2. Create reviews table
        await db.query(`
            CREATE TABLE IF NOT EXISTS reviews (
                id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
                rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
                review_text TEXT NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        `);
        console.log("✅ Created reviews table");

        console.log("Migration completed successfully! 🎉");
        process.exit(0);
    } catch (err) {
        console.error("❌ Migration failed:", err);
        process.exit(1);
    }
}

migrate();
