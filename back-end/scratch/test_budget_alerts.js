const { checkBudgetAlerts } = require("../src/utils/budgetAlerts");
const db = require("../src/config/db");
const { encrypt } = require("../src/config/encryption");

async function testBudgetAlerts() {
  const testUserId = '00000000-0000-0000-0000-000000000000'; // Replace with a real test user ID if needed

  try {
    console.log("Setting up test data...");
    
    // Ensure user exists or use a known one
    const { rows: users } = await db.query("SELECT id FROM users LIMIT 1");
    if (users.length === 0) {
        console.error("No users found in DB. Please sign up first.");
        return;
    }
    const userId = users[0].id;
    console.log(`Using user: ${userId}`);

    // Create a budget of 1000
    await db.query("DELETE FROM budgets WHERE user_id = $1 AND category = $2", [userId, 'TestBudget']);
    await db.query(
        "INSERT INTO budgets (user_id, category, amount) VALUES ($1, $2, $3)",
        [userId, 'TestBudget', encrypt('1000')]
    );

    // Create an expense of 300 (30%)
    await db.query(
        "INSERT INTO transactions (user_id, type, amount, category, date) VALUES ($1, $2, $3, $4, NOW())",
        [userId, 'expense', encrypt('300'), encrypt('TestBudget')]
    );

    console.log("Checking for 25% threshold...");
    await checkBudgetAlerts(userId);

    // Check notifications
    const { rows: notifs } = await db.query(
        "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1",
        [userId]
    );

    if (notifs.length > 0 && notifs[0].message.includes('25%')) {
        console.log("✅ Budget Alert created successfully!");
        console.log("Notification:", notifs[0].title, "-", notifs[0].message);
    } else {
        console.log("❌ Budget Alert NOT created or wrong threshold.");
        console.log("Latest notification:", notifs[0]);
    }

  } catch (err) {
    console.error("Test failed:", err);
  } finally {
    await db.end();
  }
}

testBudgetAlerts();
