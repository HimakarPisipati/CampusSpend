const db = require("../config/db");
const { encrypt, decrypt, decryptFields } = require("../config/encryption");

// Fields to encrypt in budgets table
const ENCRYPTED_FIELDS = ["category", "amount", "alert_threshold"];

// Helper: Map DB row (snake_case) to API response (camelCase)
function mapBudget(row) {
  const d = decryptFields(row, ENCRYPTED_FIELDS);
  return {
    _id: d.id,
    user: d.user_id,
    category: d.category,
    amount: Number(d.amount),
    alertThreshold: Number(d.alert_threshold),
    createdAt: d.created_at,
  };
}

// @desc    Get all budgets for the logged-in user
// @route   GET /api/budgets
exports.getBudgets = async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT * FROM budgets WHERE user_id = $1",
      [req.user.id]
    );

    res.status(200).json(rows.map(mapBudget));
  } catch (err) {
    console.error("Get Budgets Error:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Add a new category budget (e.g., Food: 5000)
// @route   POST /api/budgets
exports.addBudget = async (req, res) => {
  try {
    const { category, amount, alertThreshold } = req.body;

    // 1. Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }
    if (!category) {
      return res.status(400).json({ message: "Category is required" });
    }

    // 2. Check for duplicates (encrypt category for comparison)
    // Since category is encrypted, we need to fetch all and compare
    const { rows: allBudgets } = await db.query(
      "SELECT id, category FROM budgets WHERE user_id = $1",
      [req.user.id]
    );

    const duplicate = allBudgets.find(b => decrypt(b.category).toLowerCase() === category.toLowerCase());
    if (duplicate) {
      return res.status(400).json({ message: `Budget for ${category} already exists. Please edit it instead.` });
    }

    // 3. Create the budget
    const { rows } = await db.query(
      `INSERT INTO budgets (user_id, category, amount, alert_threshold)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, encrypt(category), encrypt(amount), encrypt(alertThreshold || 80)]
    );

    res.status(201).json(mapBudget(rows[0]));
  } catch (err) {
    console.error("Add Budget Error:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Update a specific budget
// @route   PUT /api/budgets/:id
exports.updateBudget = async (req, res) => {
  try {
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (req.body.category !== undefined) { updates.push(`category = $${paramIndex++}`); values.push(encrypt(req.body.category)); }
    if (req.body.amount !== undefined) { updates.push(`amount = $${paramIndex++}`); values.push(encrypt(req.body.amount)); }
    if (req.body.alertThreshold !== undefined) { updates.push(`alert_threshold = $${paramIndex++}`); values.push(encrypt(req.body.alertThreshold)); }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    values.push(req.params.id, req.user.id);

    const { rows } = await db.query(
      `UPDATE budgets SET ${updates.join(", ")} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.status(200).json(mapBudget(rows[0]));
  } catch (err) {
    console.error("Update Budget Error:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Delete a budget
// @route   DELETE /api/budgets/:id
exports.deleteBudget = async (req, res) => {
  try {
    const { rows } = await db.query(
      "DELETE FROM budgets WHERE id = $1 AND user_id = $2 RETURNING *",
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.status(200).json({ message: "Budget deleted" });
  } catch (err) {
    console.error("Delete Budget Error:", err.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Check & settle budget rollover surplus for the user
// @route   POST /api/budgets/rollover-check & /api/budgets/settle-rollover
exports.checkAndSettleRollover = async (req, res) => {
  try {
    const { processUserRollover } = require("../services/rolloverService");
    const { month, year } = req.body;
    const result = await processUserRollover(req.user.id, month, year);
    res.status(200).json(result);
  } catch (err) {
    console.error("Rollover Check Error:", err.message);
    res.status(500).json({ success: false, message: "Server Error", error: err.message });
  }
};