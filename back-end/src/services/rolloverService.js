const db = require("../config/db");
const { encrypt, decrypt } = require("../config/encryption");

/**
 * Executes a budget rollover calculation for a specific user or all users.
 * Target month defaults to the previous calendar month (e.g. YYYY-MM).
 */
async function processUserRollover(userId, targetMonth = null, targetYear = null) {
  const now = new Date();
  let month = targetMonth;
  let year = targetYear;

  if (!month || !year) {
    const lastDayOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    month = lastDayOfPrevMonth.getMonth() + 1;
    year = lastDayOfPrevMonth.getFullYear();
  }

  const cycleMonthStr = `${year}-${String(month).padStart(2, "0")}`;

  // 1. Check if rollover was already executed for this user & cycle month
  try {
    const { rows: existingLogs } = await db.query(
      "SELECT * FROM budget_rollover_logs WHERE user_id = $1 AND cycle_month = $2",
      [userId, cycleMonthStr]
    );
    if (existingLogs.length > 0) {
      return {
        alreadyExecuted: true,
        log: existingLogs[0],
        message: `Rollover for ${cycleMonthStr} has already been settled.`,
      };
    }
  } catch (err) {
    // If table doesn't exist yet, we will continue
    console.warn("[RolloverService] Check log warning:", err.message);
  }

  // 2. Calculate User's Total Budget for that period
  const { rows: budgetRows } = await db.query(
    "SELECT category, amount FROM budgets WHERE user_id = $1",
    [userId]
  );

  let totalBudget = 0;
  let generalBudget = null;

  for (const b of budgetRows) {
    try {
      const cat = decrypt(b.category).toLowerCase();
      const amt = Number(decrypt(b.amount));
      if (!isNaN(amt)) {
        if (cat === "general") generalBudget = amt;
        totalBudget += amt;
      }
    } catch (e) {}
  }

  if (generalBudget !== null) {
    totalBudget = generalBudget;
  }

  if (totalBudget <= 0) {
    return {
      success: false,
      amount: 0,
      message: "No active budgets found to roll over.",
    };
  }

  // 3. Calculate Expenses for that cycle month
  const { rows: expenseRows } = await db.query(
    `SELECT COALESCE(SUM(amount::numeric), 0) AS total_spent
     FROM transactions
     WHERE user_id = $1
       AND type = 'expense'
       AND EXTRACT(MONTH FROM date) = $2
       AND EXTRACT(YEAR FROM date) = $3`,
    [userId, month, year]
  );

  const totalSpent = Number(expenseRows[0]?.total_spent || 0);
  const remainingSurplus = Math.max(0, totalBudget - totalSpent);

  if (remainingSurplus <= 0) {
    return {
      success: false,
      amount: 0,
      message: `No surplus available. Spent ₹${totalSpent} against budget of ₹${totalBudget}.`,
    };
  }

  // 4. Find User's designated primary active goal or oldest incomplete goal
  const { rows: goals } = await db.query(
    "SELECT * FROM savings_goals WHERE user_id = $1 ORDER BY is_primary DESC, created_at ASC",
    [userId]
  );

  if (goals.length === 0) {
    return {
      success: false,
      amount: remainingSurplus,
      message: "Surplus detected, but no savings goals found to receive funds.",
    };
  }

  // Find goal flagged as primary or oldest incomplete goal
  let targetGoal = goals.find((g) => g.is_primary === true);
  if (!targetGoal) {
    targetGoal = goals.find((g) => {
      const curr = Number(decrypt(g.current_amount) || 0);
      const tgt = Number(decrypt(g.target_amount) || 0);
      return !g.is_completed && curr < tgt;
    }) || goals[0];
  }

  const currentAmount = Number(decrypt(targetGoal.current_amount) || 0);
  const targetAmount = Number(decrypt(targetGoal.target_amount) || 0);
  const newAmount = currentAmount + remainingSurplus;
  const isCompleted = targetAmount > 0 && newAmount >= targetAmount;

  // 5. Update Target Savings Goal
  await db.query(
    `UPDATE savings_goals 
     SET current_amount = $1, is_completed = $2
     WHERE id = $3`,
    [encrypt(newAmount.toString()), isCompleted, targetGoal.id]
  );

  // 6. Record contribution
  try {
    await db.query(
      "INSERT INTO savings_contributions (goal_id, user_id, amount) VALUES ($1, $2, $3)",
      [targetGoal.id, userId, remainingSurplus]
    );
  } catch (contribErr) {
    console.warn("[RolloverService] savings_contributions insert error:", contribErr.message);
  }

  // 7. Create an audit Transaction
  try {
    const goalName = decrypt(targetGoal.name) || "Savings Goal";
    await db.query(
      `INSERT INTO transactions (user_id, type, amount, category, note, payment_method, date)
       VALUES ($1, 'income', $2, 'Budget Rollover', $3, 'upi', NOW())`,
      [
        userId,
        remainingSurplus,
        `Monthly savings surplus of ₹${remainingSurplus.toLocaleString()} rolled over into: ${goalName}`,
      ]
    );
  } catch (txErr) {
    console.warn("[RolloverService] Audit transaction error:", txErr.message);
  }

  // 8. Log rollover in budget_rollover_logs
  try {
    await db.query(
      `INSERT INTO budget_rollover_logs (user_id, goal_id, amount, cycle_month, status)
       VALUES ($1, $2, $3, $4, 'completed')
       ON CONFLICT (user_id, cycle_month) DO UPDATE 
       SET amount = EXCLUDED.amount, status = 'completed', executed_at = NOW()`,
      [userId, targetGoal.id, remainingSurplus, cycleMonthStr]
    );
  } catch (logErr) {
    console.warn("[RolloverService] budget_rollover_logs error:", logErr.message);
  }

  // 9. Send Notification to User
  try {
    const goalName = decrypt(targetGoal.name) || "Savings Goal";
    await db.query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES ($1, $2, $3, $4)`,
      [
        userId,
        "🎉 Monthly Budget Rollover",
        `You saved ₹${remainingSurplus.toLocaleString()} from last month's budget! It has been automatically added toward your "${goalName}" goal.`,
        "success",
      ]
    );
  } catch (notifErr) {
    console.warn("[RolloverService] Notification error:", notifErr.message);
  }

  return {
    success: true,
    amount: remainingSurplus,
    goalId: targetGoal.id,
    goalName: decrypt(targetGoal.name),
    newAmount,
    isCompleted,
    cycleMonth: cycleMonthStr,
    message: `Successfully rolled over ₹${remainingSurplus.toLocaleString()} to ${decrypt(targetGoal.name)}!`,
  };
}

module.exports = {
  processUserRollover,
};
