const db = require("./src/config/db");

async function setupReviews() {
    try {
        console.log("Creating reviews table...");
        await db.query(`
            CREATE TABLE IF NOT EXISTS reviews (
                id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
                rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
                comment TEXT NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
        `);
        
        console.log("Creating index...");
        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at);
        `);
        
        console.log("✅ Reviews table setup successfully!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Error setting up reviews table:", err.message);
        process.exit(1);
    }
}

setupReviews();
