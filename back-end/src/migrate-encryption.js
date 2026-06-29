/**
 * Migration: Convert NUMERIC columns to TEXT for encryption support.
 * Run once: node src/migrate-encryption.js
 */
require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function migrate() {
    const client = await pool.connect();
    try {
        console.log("🔄 Starting encryption migration...\n");

        // -- TRANSACTIONS TABLE --
        console.log("1️⃣  Transactions: dropping CHECK constraints, changing amount to TEXT...");
        await client.query(`ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_type_check;`);
        await client.query(`ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_payment_method_check;`);
        await client.query(`ALTER TABLE transactions ALTER COLUMN amount TYPE TEXT USING amount::TEXT;`);
        console.log("   ✅ Transactions done\n");

        // -- BUDGETS TABLE --
        console.log("2️⃣  Budgets: dropping constraints, changing columns to TEXT...");
        await client.query(`ALTER TABLE budgets DROP CONSTRAINT IF EXISTS budgets_amount_check;`);
        await client.query(`ALTER TABLE budgets DROP CONSTRAINT IF EXISTS budgets_user_id_category_key;`);
        await client.query(`ALTER TABLE budgets ALTER COLUMN amount TYPE TEXT USING amount::TEXT;`);
        await client.query(`ALTER TABLE budgets ALTER COLUMN alert_threshold TYPE TEXT USING alert_threshold::TEXT;`);
        console.log("   ✅ Budgets done\n");

        // -- SAVINGS_GOALS TABLE --
        console.log("3️⃣  Savings Goals: changing columns to TEXT...");
        await client.query(`ALTER TABLE savings_goals ALTER COLUMN target_amount TYPE TEXT USING target_amount::TEXT;`);
        await client.query(`ALTER TABLE savings_goals ALTER COLUMN current_amount TYPE TEXT USING current_amount::TEXT;`);
        console.log("   ✅ Savings Goals done\n");

        // -- DUES TABLE --
        console.log("4️⃣  Dues: dropping constraints, changing columns to TEXT...");
        await client.query(`ALTER TABLE dues DROP CONSTRAINT IF EXISTS dues_type_check;`);
        await client.query(`ALTER TABLE dues DROP CONSTRAINT IF EXISTS dues_amount_check;`);
        await client.query(`ALTER TABLE dues ALTER COLUMN amount TYPE TEXT USING amount::TEXT;`);
        // Add payment_method column if it doesn't exist
        await client.query(`
      DO $$ BEGIN
        ALTER TABLE dues ADD COLUMN payment_method TEXT;
      EXCEPTION WHEN duplicate_column THEN NULL;
      END $$;
    `);
        console.log("   ✅ Dues done\n");

        // -- SALARY_ENTRIES TABLE --
        console.log("5️⃣  Salary Entries: dropping generated column, constraints, changing to TEXT...");
        // Drop the GENERATED column first (can't alter it)
        await client.query(`ALTER TABLE salary_entries DROP COLUMN IF EXISTS net_salary;`);
        // Add it back as regular TEXT column
        await client.query(`
      DO $$ BEGIN
        ALTER TABLE salary_entries ADD COLUMN net_salary TEXT;
      EXCEPTION WHEN duplicate_column THEN NULL;
      END $$;
    `);
        await client.query(`ALTER TABLE salary_entries DROP CONSTRAINT IF EXISTS salary_entries_user_id_month_key;`);
        await client.query(`ALTER TABLE salary_entries DROP CONSTRAINT IF EXISTS salary_entries_gross_salary_check;`);
        await client.query(`ALTER TABLE salary_entries ALTER COLUMN gross_salary TYPE TEXT USING gross_salary::TEXT;`);
        await client.query(`ALTER TABLE salary_entries ALTER COLUMN pf TYPE TEXT USING pf::TEXT;`);
        await client.query(`ALTER TABLE salary_entries ALTER COLUMN tax TYPE TEXT USING tax::TEXT;`);
        await client.query(`ALTER TABLE salary_entries ALTER COLUMN insurance TYPE TEXT USING insurance::TEXT;`);
        await client.query(`ALTER TABLE salary_entries ALTER COLUMN other_deductions TYPE TEXT USING other_deductions::TEXT;`);
        console.log("   ✅ Salary Entries done\n");

        console.log("🎉 Migration complete! All columns are now TEXT for encrypted storage.");
        console.log("⚠️  Note: Any existing plaintext data will still work (backwards compatible).");
        console.log("    New data will be encrypted automatically.");
    } catch (err) {
        console.error("❌ Migration failed:", err.message);
        throw err;
    } finally {
        client.release();
        await pool.end();
    }
}

migrate();
