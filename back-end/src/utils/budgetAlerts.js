const db = require("../config/db");
const { decrypt } = require("../config/encryption");
const { sendBudgetAlertEmail } = require("../config/resendEmail");
const { createNotification } = require("../controllers/notificationController");

/**
 * Check budget usage and send alerts if thresholds (25%, 50%, 75%, 100%) are crossed.
 */
exports.checkBudgetAlerts = async (userId) => {
  try {
    console.log(`[BudgetAlert] Checking budgets for user ${userId}`);

    // 1. Fetch user details for email and currency
    const { rows: userRows } = await db.query(
      "SELECT name, email, currency FROM users WHERE id = $1",
      [userId]
    );
    if (userRows.length === 0) {
      console.log(`[BudgetAlert] User ${userId} not found, skipping`);
      return;
    }
    const user = userRows[0];
    console.log(`[BudgetAlert] User: ${user.name} (${user.email})`);

    // 2. Fetch all budgets for the user
    const { rows: budgetRows } = await db.query(
      "SELECT * FROM budgets WHERE user_id = $1",
      [userId]
    );
    if (budgetRows.length === 0) {
      console.log(`[BudgetAlert] No budgets found for user ${userId}, skipping`);
      return;
    }
    console.log(`[BudgetAlert] Found ${budgetRows.length} budget(s)`);

    // 3. Fetch this month's transactions
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { rows: transRows } = await db.query(
      "SELECT amount, category FROM transactions WHERE user_id = $1 AND date >= $2 AND type = 'expense'",
      [userId, startOfMonth.toISOString()]
    );
    console.log(`[BudgetAlert] Found ${transRows.length} expense transaction(s) this month`);

    if (transRows.length === 0) {
      console.log(`[BudgetAlert] No expenses this month, skipping alerts`);
      return;
    }

    // Decrypt transaction categories (amount is stored as plain text in transactions table)
    const transactions = transRows.map(t => ({
      amount: Number(t.amount),
      category: decrypt(t.category)
    }));

    // Process each budget
    for (const bRow of budgetRows) {
      try {
        // Decrypt budget amount and category
        const budgetLimit = Number(decrypt(bRow.amount));
        const category = decrypt(bRow.category);

        if (!budgetLimit || budgetLimit <= 0 || isNaN(budgetLimit)) {
          console.warn(`[BudgetAlert] Invalid budget limit for budget ${bRow.id}: ${budgetLimit}, skipping`);
          continue;
        }

        const isGlobal = category.toLowerCase() === 'general' || category.toLowerCase() === 'global';

        // Calculate current spending for this budget
        let spent = 0;
        if (isGlobal) {
          spent = transactions.reduce((sum, t) => sum + t.amount, 0);
        } else {
          spent = transactions
            .filter(t => t.category.toLowerCase() === category.toLowerCase())
            .reduce((sum, t) => sum + t.amount, 0);
        }

        const usagePercent = Math.round((spent / budgetLimit) * 100);
        console.log(`[BudgetAlert] "${category}": ${spent}/${budgetLimit} = ${usagePercent}%`);

        const thresholds = [25, 50, 75, 100]; // ascending order — send ALL crossed thresholds

        // First: Clean up stale notifications for thresholds no longer crossed
        // (e.g., user deleted transactions and spending dropped from 100% to 40%)
        for (const threshold of thresholds) {
          if (usagePercent < threshold) {
            const alertTitle = isGlobal 
              ? `Global Budget Alert: ${threshold}% Used` 
              : `Budget Alert: ${category} — ${threshold}% Used`;
            
            const { rowCount } = await db.query(
              "DELETE FROM notifications WHERE user_id = $1 AND title = $2 AND created_at >= $3",
              [userId, alertTitle, startOfMonth.toISOString()]
            );
            if (rowCount > 0) {
              console.log(`[BudgetAlert] 🧹 Cleaned stale ${threshold}% alert for "${category}" (spending now ${usagePercent}%)`);
            }
          }
        }

        // Then: Check EVERY threshold that has been crossed and send alerts for unsent ones
        for (const threshold of thresholds) {
          if (usagePercent >= threshold) {
            // Define unique title for this alert
            const alertTitle = isGlobal 
              ? `Global Budget Alert: ${threshold}% Used` 
              : `Budget Alert: ${category} — ${threshold}% Used`;
            
            // Check if an alert for this specific threshold has already been sent THIS MONTH
            const { rows: existingNotif } = await db.query(
              "SELECT id FROM notifications WHERE user_id = $1 AND title = $2 AND created_at >= $3",
              [userId, alertTitle, startOfMonth.toISOString()]
            );

            if (existingNotif.length === 0) {
              const currencySymbol = user.currency === 'INR' ? '₹' : (user.currency || '₹');
              const message = `You have used ${threshold}% of your ${category} budget (${currencySymbol}${spent.toLocaleString()} / ${currencySymbol}${budgetLimit.toLocaleString()}).`;
              
              console.log(`[BudgetAlert] ✉️ Sending ${threshold}% alert email for "${category}" to ${user.email}`);

              // Send Email
              const emailResult = await sendBudgetAlertEmail(
                user.email, 
                user.name, 
                category, 
                threshold, 
                spent, 
                budgetLimit, 
                currencySymbol
              );

              if (emailResult.success) {
                console.log(`[BudgetAlert] ✅ Email sent successfully for "${category}" ${threshold}%`);
              } else {
                console.error(`[BudgetAlert] ❌ Email failed for "${category}":`, emailResult.error);
              }

              // Create In-App Notification (always, even if email fails)
              await createNotification(
                userId, 
                alertTitle, 
                message, 
                threshold >= 100 ? 'error' : 'warning', 
                emailResult.success // emailSent
              );
              console.log(`[BudgetAlert] ✅ In-app notification created: "${alertTitle}"`);
            } else {
              console.log(`[BudgetAlert] ⏭️ Alert "${alertTitle}" already sent this month, skipping`);
            }
          }
        }

        if (usagePercent < 25) {
          console.log(`[BudgetAlert] ✅ "${category}" under threshold (${usagePercent}%)`);
        }
      } catch (budgetErr) {
        console.error(`[BudgetAlert] ❌ Error processing budget ${bRow.id}:`, budgetErr.message);
        // Continue to next budget instead of aborting entirely
      }
    }
  } catch (err) {
    console.error("[BudgetAlert] ❌ Check Budget Alerts Error:", err);
  }
};
