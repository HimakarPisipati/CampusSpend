const db = require("../config/db");
const { encrypt, decrypt, decryptFields } = require("../config/encryption");

// Fields to encrypt in savings_goals table
const ENCRYPTED_FIELDS = ["name", "target_amount", "current_amount", "emoji"];

// Helper: Map DB row (snake_case) to API response (camelCase)
function mapGoal(row) {
  const d = decryptFields(row, ENCRYPTED_FIELDS);
  return {
    _id: d.id,
    user: d.user_id,
    name: d.name,
    targetAmount: Number(d.target_amount),
    currentAmount: Number(d.current_amount),
    emoji: d.emoji,
    priorityWeight: d.priority_weight !== undefined && d.priority_weight !== null ? d.priority_weight : 100,
    isPrimary: d.is_primary === true,
    isCompleted: d.is_completed === true,
    createdAt: d.created_at,
  };
}

// Get all goals
exports.getGoals = async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT * FROM savings_goals WHERE user_id = $1",
      [req.user.id]
    );

    res.json(rows.map(mapGoal));
  } catch (err) {
    console.error("GET Error:", err.message);
    res.status(500).send("Server Error");
  }
};

// Create a new goal
exports.createGoal = async (req, res) => {
  try {
    const { name, targetAmount, currentAmount, emoji } = req.body;

    if (!req.user || !req.user.id) {
      return res.status(401).json({ msg: "User authentication failed" });
    }

    const { rows } = await db.query(
      `INSERT INTO savings_goals (user_id, name, target_amount, current_amount, emoji, priority_weight)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.user.id, 
        encrypt(name), 
        encrypt(targetAmount), 
        encrypt(currentAmount || 0), 
        encrypt(emoji || "🎯"),
        req.body.priorityWeight !== undefined ? req.body.priorityWeight : 100
      ]
    );

    const goal = rows[0];

    // Record initial contribution if any
    if (Number(currentAmount) > 0) {
      await db.query(
        "INSERT INTO savings_contributions (goal_id, user_id, amount) VALUES ($1, $2, $3)",
        [goal.id, req.user.id, Number(currentAmount)]
      );
    }

    res.json(mapGoal(goal));
  } catch (err) {
    console.error("CREATE Error:", err);
    res.status(500).send(`Server Error: ${err.message}`);
  }
};

// Update a goal
exports.updateGoal = async (req, res) => {
  try {
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (req.body.name !== undefined) { updates.push(`name = $${paramIndex++}`); values.push(encrypt(req.body.name)); }
    if (req.body.targetAmount !== undefined) { updates.push(`target_amount = $${paramIndex++}`); values.push(encrypt(req.body.targetAmount)); }
    if (req.body.currentAmount !== undefined) { updates.push(`current_amount = $${paramIndex++}`); values.push(encrypt(req.body.currentAmount)); }
    if (req.body.emoji !== undefined) { updates.push(`emoji = $${paramIndex++}`); values.push(encrypt(req.body.emoji)); }
    if (req.body.priorityWeight !== undefined) { updates.push(`priority_weight = $${paramIndex++}`); values.push(req.body.priorityWeight); }
    if (req.body.isPrimary !== undefined) { updates.push(`is_primary = $${paramIndex++}`); values.push(req.body.isPrimary === true); }
    if (req.body.isCompleted !== undefined) { updates.push(`is_completed = $${paramIndex++}`); values.push(req.body.isCompleted === true); }

    if (updates.length === 0) {
      return res.status(400).json({ msg: "No fields to update" });
    }

    values.push(req.params.id, req.user.id);

    let contributionAmount = 0;
    if (req.body.currentAmount !== undefined) {
      // Fetch old amount to calculate contribution difference
      const { rows: oldRows } = await db.query("SELECT current_amount FROM savings_goals WHERE id = $1 AND user_id = $2", [req.params.id, req.user.id]);
      if (oldRows.length > 0) {
        const oldAmountStr = decrypt(oldRows[0].current_amount);
        const oldAmount = Number(oldAmountStr) || 0;
        const newAmount = Number(req.body.currentAmount) || 0;
        contributionAmount = newAmount - oldAmount;
      }
    }

    const { rows } = await db.query(
      `UPDATE savings_goals SET ${updates.join(", ")} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Goal not found" });
    }

    // Insert contribution record if added money
    if (contributionAmount !== 0) {
      await db.query(
        "INSERT INTO savings_contributions (goal_id, user_id, amount) VALUES ($1, $2, $3)",
        [req.params.id, req.user.id, contributionAmount]
      );
    }

    res.json(mapGoal(rows[0]));
  } catch (err) {
    console.error("UPDATE Error:", err.message);
    res.status(500).send("Server Error");
  }
};

// Delete a goal
exports.deleteGoal = async (req, res) => {
  try {
    const { rows } = await db.query(
      "DELETE FROM savings_goals WHERE id = $1 AND user_id = $2 RETURNING *",
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Goal not found" });
    }

    res.json({ msg: "Goal removed" });
  } catch (err) {
    console.error("DELETE Error:", err.message);
    res.status(500).send("Server Error");
  }
};

// Get monthly savings stats
exports.getMonthlyStats = async (req, res) => {
  try {
    const { month, year } = req.query; // e.g., month=5, year=2026
    if (!month || !year) {
      return res.status(400).json({ msg: "Month and year are required" });
    }

    // 1. Get total saved in this month
    const { rows: savedRows } = await db.query(
      `SELECT COALESCE(SUM(amount::numeric), 0) as total_saved 
       FROM savings_contributions 
       WHERE user_id = $1 
         AND EXTRACT(MONTH FROM date) = $2 
         AND EXTRACT(YEAR FROM date) = $3`,
      [req.user.id, month, year]
    );
    const totalSaved = Number(savedRows[0].total_saved);

    // 2. Calculate Unspent Budget (Total Budget - Total Expense for month)
    const { rows: budgetRows } = await db.query(
      `SELECT category, amount FROM budgets WHERE user_id = $1`,
      [req.user.id]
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
      [req.user.id, month, year]
    );

    const totalExpense = Number(expenseRows[0].total_expense);
    const unspentBudget = Math.max(0, totalBudget - totalExpense);

    res.json({
      totalSaved,
      unspentBudget,
      totalBudget,
      totalExpense
    });
  } catch (err) {
    console.error("STATS Error:", err.message);
    res.status(500).send("Server Error");
  }
};

// Sweep unspent budget across goals based on priority
exports.sweepBudget = async (req, res) => {
  try {
    // If goalId is passed, manual sweep to specific goal
    // If no goalId, automatic sweep to all goals based on priority
    let { goalId, amount } = req.body;
    amount = Number(amount);
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ msg: "Invalid amount" });
    }

    if (goalId) {
      // Manual sweep to a single goal
      const { rows: goalRows } = await db.query("SELECT * FROM savings_goals WHERE id = $1 AND user_id = $2", [goalId, req.user.id]);
      if (goalRows.length === 0) return res.status(404).json({ msg: "Goal not found" });

      const currentAmount = Number(decrypt(goalRows[0].current_amount) || 0);
      const newAmount = currentAmount + amount;

      const { rows: updatedRows } = await db.query(
        "UPDATE savings_goals SET current_amount = $1 WHERE id = $2 RETURNING *",
        [encrypt(newAmount.toString()), goalId]
      );
      await db.query(
        "INSERT INTO savings_contributions (goal_id, user_id, amount) VALUES ($1, $2, $3)",
        [goalId, req.user.id, amount]
      );

      return res.json({ success: true, goal: mapGoal(updatedRows[0]) });
    } else {
      // Priority based proportional sweep
      const { rows: goals } = await db.query("SELECT * FROM savings_goals WHERE user_id = $1", [req.user.id]);
      if (goals.length === 0) {
        return res.status(400).json({ msg: "No savings goals exist to sweep into." });
      }

      let totalWeight = 0;
      goals.forEach(g => {
        totalWeight += (g.priority_weight !== null && g.priority_weight !== undefined) ? g.priority_weight : 100;
      });

      if (totalWeight === 0) totalWeight = goals.length; // fallback

      const updatedGoals = [];
      for (const goal of goals) {
        const weight = (goal.priority_weight !== null && goal.priority_weight !== undefined) ? goal.priority_weight : 100;
        const portion = (weight / totalWeight) * amount;
        
        if (portion > 0) {
          const currentAmount = Number(decrypt(goal.current_amount) || 0);
          const newAmount = currentAmount + portion;

          const { rows: updatedRows } = await db.query(
            "UPDATE savings_goals SET current_amount = $1 WHERE id = $2 RETURNING *",
            [encrypt(newAmount.toString()), goal.id]
          );

          await db.query(
            "INSERT INTO savings_contributions (goal_id, user_id, amount) VALUES ($1, $2, $3)",
            [goal.id, req.user.id, portion]
          );
          
          updatedGoals.push(mapGoal(updatedRows[0]));
        }
      }

      return res.json({ success: true, goals: updatedGoals });
    }
  } catch (err) {
    console.error("SWEEP Error:", err.message);
    res.status(500).send("Server Error");
  }
};

// Set a primary goal for budget surplus rollover
exports.setPrimaryGoal = async (req, res) => {
  try {
    const goalId = req.params.id;
    const userId = req.user.id;

    // First unset is_primary on all goals of this user
    await db.query(
      "UPDATE savings_goals SET is_primary = FALSE WHERE user_id = $1",
      [userId]
    );

    // Set chosen goal as primary
    const { rows } = await db.query(
      "UPDATE savings_goals SET is_primary = TRUE WHERE id = $1 AND user_id = $2 RETURNING *",
      [goalId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: "Goal not found" });
    }

    res.json({
      success: true,
      message: "Goal set as primary auto-rollover target",
      goal: mapGoal(rows[0]),
    });
  } catch (err) {
    console.error("Set Primary Goal Error:", err.message);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};