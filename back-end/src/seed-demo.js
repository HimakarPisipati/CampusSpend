const bcrypt = require("bcryptjs");
const db = require("./config/db");

async function seedDemo() {
  const email = "demo@campispend.com";
  const password = "demo1234";
  const name = "Demo User";
  const userMode = "student";

  try {
    console.log("Checking for demo user...");
    const { rows: existing } = await db.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.length > 0) {
      console.log("✅ Demo user already exists.");
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    await db.query(
      "INSERT INTO users (name, email, password_hash, user_mode) VALUES ($1, $2, $3, $4)",
      [name, email, hash, userMode]
    );

    console.log("✅ Demo user created successfully (demo@campispend.com / demo1234)");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding demo user:", err);
    process.exit(1);
  }
}

seedDemo();
