require("dotenv").config();
const cron = require("node-cron");
const db = require("./db");
const { encrypt, decrypt } = require("./encryption");

async function runAutoSweep() {
  console.log("🧹 [AutoSweepJob] Running end-of-month budget sweep...");
  try {
    // Determine the previous month
    const now = new Date();
    // E.g., if today is June 1st (month 5 in JS), previous month is May (month 4 in JS, which is 5 in SQL EXTRACT)
    // Actually, to be safe, just subtract 1 day from now
    const lastDayOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const month = lastDayOfPrevMonth.getMonth() + 1;
    const year = lastDayOfPrevMonth.getFullYear();

    const { rows: users } = await db.query("SELECT id FROM users");
    
    for (const user of users) {
      try {
        const userId = user.id;

        // Calculate unspent budget
        const { rows: budgetRows } = await db.query(
          `SELECT category, amount FROM budgets WHERE user_id = $1`,
          [userId]
        );
        let totalBudget = 0;
        let globalBudgetAmount = null;
        for (const row of budgetRows) {
          try {
            const decryptedCategory = decrypt(row.category).toLowerCase();
            const decryptedAmount = Number(decrypt(row.amount));
            if (!isNaN(decryptedAmount)) {
              if (decryptedCategory === "general") {
                globalBudgetAmount = decryptedAmount;
              }
              totalBudget += decryptedAmount;
            }
          } catch(e) {}
        }
        if (globalBudgetAmount !== null) {
          totalBudget = globalBudgetAmount;
        }
        
        const { rows: expenseRows } = await db.query(
          `SELECT COALESCE(SUM(amount::numeric), 0) as total_expense 
           FROM transactions 
           WHERE user_id = $1 AND type = 'expense'
             AND EXTRACT(MONTH FROM date) = $2 
             AND EXTRACT(YEAR FROM date) = $3`,
          [userId, month, year]
        );

        const totalExpense = Number(expenseRows[0].total_expense);
        const unspentBudget = Math.max(0, totalBudget - totalExpense);

        if (unspentBudget > 0) {
          const { rows: goals } = await db.query("SELECT * FROM savings_goals WHERE user_id = $1", [userId]);
          if (goals.length > 0) {
            let totalWeight = 0;
            goals.forEach(g => {
              totalWeight += (g.priority_weight !== null && g.priority_weight !== undefined) ? g.priority_weight : 100;
            });
            if (totalWeight === 0) totalWeight = goals.length;

            for (const goal of goals) {
              const weight = (goal.priority_weight !== null && goal.priority_weight !== undefined) ? goal.priority_weight : 100;
              const portion = (weight / totalWeight) * unspentBudget;
              
              if (portion > 0) {
                const currentAmount = Number(decrypt(goal.current_amount) || 0);
                const newAmount = currentAmount + portion;

                await db.query(
                  "UPDATE savings_goals SET current_amount = $1 WHERE id = $2",
                  [encrypt(newAmount.toString()), goal.id]
                );

                await db.query(
                  "INSERT INTO savings_contributions (goal_id, user_id, amount) VALUES ($1, $2, $3)",
                  [goal.id, userId, portion]
                );
              }
            }

            // Create notification
            await db.query(
              `INSERT INTO notifications (user_id, title, message, type)
               VALUES ($1, $2, $3, $4)`,
              [
                userId,
                "💰 Automatic Savings Sweep",
                `₹${unspentBudget.toLocaleString()} of your unspent budget from last month was automatically distributed to your savings goals!`,
                "success"
              ]
            );
            console.log(`✅ [AutoSweepJob] Swept ₹${unspentBudget} for user ${userId}`);
          }
        }
      } catch (userErr) {
        console.error(`❌ [AutoSweepJob] Error for user ${user.id}:`, userErr.message);
      }
    }
  } catch (err) {
    console.error("❌ [AutoSweepJob] General error:", err.message);
  }
}

function startAutoSweepJob() {
  // Run exactly at midnight on the 1st day of every month
  cron.schedule("0 0 1 * *", () => {
    runAutoSweep().catch(err => {
      console.error("❌ [AutoSweepJob] Cron error:", err.message);
    });
  });
  console.log("✅ [AutoSweepJob] Scheduled to run on the 1st of every month");
}

module.exports = { startAutoSweepJob, runAutoSweep };
