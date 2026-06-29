require('dotenv').config();
const db = require('./src/config/db');

async function seedReviews() {
  try {
    console.log("Seeding reviews...");
    
    // Find the user ID for himakar
    const { rows: users } = await db.query("SELECT id FROM users WHERE email = $1", ['p.v.s.r.s.himakar@gmail.com']);
    
    if (users.length === 0) {
      console.log("User himakar not found. Skipping seeding.");
      process.exit(0);
    }
    
    const userId = users[0].id;
    
    const reviews = [
      {
        rating: 5,
        comment: "CampusSpend helped me save ₹5,000 in just 2 months! Now I can finally afford that trip to Goa."
      },
      {
        rating: 5,
        comment: "Best expense tracker for students! Simple UI and the insights actually help me cut unnecessary spending."
      },
      {
        rating: 5,
        comment: "I love how it shows me where my pocket money goes. The category breakdown is super helpful!"
      }
    ];
    
    for (const r of reviews) {
      await db.query(
        "INSERT INTO reviews (user_id, rating, comment) VALUES ($1, $2, $3)",
        [userId, r.rating, r.comment]
      );
    }
    
    console.log("✅ Seeded 3 reviews successfully!");
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    process.exit(0);
  }
}

seedReviews();
