const bcrypt = require("bcryptjs");
const { Client } = require("pg");
require("dotenv").config();

async function seedAdmin() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log("Connected to database.");

    // 1. Add role column if it doesn't exist
    console.log("Ensuring 'role' column exists...");
    await client.query(`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='users' AND COLUMN_NAME='role') THEN
          ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user';
        END IF;
      END $$;
    `);

    // 2. Hash the password
    const email = "campusspend@gmail.com";
    const password = "123456";
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 3. Create or Update Admin User
    console.log(`Upserting admin user: ${email}`);
    await client.query(`
      INSERT INTO users (name, email, password_hash, user_mode, role)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (email) 
      DO UPDATE SET 
        password_hash = EXCLUDED.password_hash,
        role = EXCLUDED.role,
        user_mode = EXCLUDED.user_mode,
        updated_at = NOW();
    `, ["Admin", email, passwordHash, "student", "admin"]);

    console.log("Admin user seeded successfully! ✅");
  } catch (err) {
    console.error("Error seeding admin:", err);
  } finally {
    await client.end();
  }
}

seedAdmin();
