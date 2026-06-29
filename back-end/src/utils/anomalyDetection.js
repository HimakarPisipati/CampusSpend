const db = require("../config/db");
const { decrypt } = require("../config/encryption");
const { createNotification } = require("../controllers/notificationController");

/**
 * Checks if a new transaction is an anomaly compared to historical data
 * @param {string} userId - ID of the user
 * @param {number} amount - Amount of the current transaction
 * @param {string} category - Category of the current transaction
 */
exports.checkAnomaly = async (userId, amount, category) => {
  try {
    // 1. Fetch the last 10 transactions in this category for this user
    // We fetch category and amount. Note that category is encrypted in the DB.
    const { rows: transRows } = await db.query(
      "SELECT amount, category FROM transactions WHERE user_id = $1 AND type = 'expense' ORDER BY date DESC LIMIT 50",
      [userId]
    );

    if (transRows.length < 3) {
      // Not enough data to determine an anomaly
      return;
    }

    // 2. Decrypt and filter by the current category
    const categoryLower = category.toLowerCase();
    const history = transRows
      .map(t => ({
        amount: Number(t.amount),
        category: decrypt(t.category).toLowerCase()
      }))
      .filter(t => t.category === categoryLower);

    if (history.length < 3) {
      // Still not enough category-specific data
      return;
    }

    // 3. Calculate the Average
    const sum = history.reduce((acc, t) => acc + t.amount, 0);
    const avg = sum / history.length;

    // 4. Anomaly Rules:
    // - Amount is 3x higher than average
    // - Amount is greater than ₹1,000 (to ignore small variations)
    const threshold = avg * 3;
    
    if (amount > threshold && amount > 1000) {
      console.log(`[AnomalyDetection] 🚨 Potential anomaly detected for user ${userId} in ${category}: ₹${amount} vs Avg ₹${Math.round(avg)}`);
      
      const title = "⚠️ High Expense Alert";
      const message = `We detected an unusually high expense of ₹${amount.toLocaleString()} in "${category}". This is ${Math.round(amount/avg)}x higher than your usual average of ₹${Math.round(avg).toLocaleString()}.`;
      
      await createNotification(
        userId,
        title,
        message,
        'warning',
        false // emailSent
      );
    }
  } catch (err) {
    console.error("[AnomalyDetection] Error:", err.message);
  }
};
