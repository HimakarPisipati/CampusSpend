const db = require("../config/db");
const { decryptFields, encryptFields, encrypt, decrypt } = require("../config/encryption");
const { checkBudgetAlerts } = require("../utils/budgetAlerts");
const { checkAnomaly } = require("../utils/anomalyDetection");

// Fields to encrypt in transactions table
const ENCRYPTED_FIELDS = ["category", "note"];

// Helper: Map DB row (snake_case) to API response (camelCase)
function mapTransaction(row) {
  // Decrypt the row first
  const d = decryptFields(row, ENCRYPTED_FIELDS);
  return {
    _id: d.id,
    user: d.user_id,
    type: d.type,
    amount: Number(d.amount),
    category: d.category,
    note: d.note,
    paymentMethod: d.payment_method,
    date: d.date,
    createdAt: d.created_at,
    updatedAt: d.updated_at,
  };
}

// @desc    Add transaction
// @route   POST /api/transactions
// @access  Private
exports.addTransaction = async (req, res) => {
  try {
    console.log("DEBUG BACKEND: incoming req.body:", req.body);
    const { type, amount, category, note, paymentMethod, date } = req.body;
    console.log("DEBUG BACKEND: amount received:", amount);

    // 1. Basic Validation
    if (!amount || !category || !type) {
      return res.status(400).json({ message: "Please fill in amount, category, and type" });
    }

    // 2. Encrypt sensitive fields
    const encCategory = encrypt(category);
    const encNote = encrypt(note);

    // 3. Create transaction
    console.log("DEBUG BACKEND: inserting into DB. values:", [req.user.id, type, amount, encCategory, encNote, paymentMethod || "cash", date || new Date().toISOString()]);
    const { rows } = await db.query(
      `INSERT INTO transactions (user_id, type, amount, category, note, payment_method, date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.user.id, type, amount, encCategory, encNote, paymentMethod || "cash", date || new Date().toISOString()]
    );
    console.log("DEBUG BACKEND: DB returned row:", rows[0]);

    const transaction = mapTransaction(rows[0]);

    // 4. Background: Check budget alerts and anomalies
    if (type === 'expense') {
      // Run asynchronously without awaiting to avoid slowing down the request
      checkBudgetAlerts(req.user.id).catch(err => console.error('[BudgetAlert] Unhandled error:', err.message));
      checkAnomaly(req.user.id, Number(amount), category).catch(err => console.error('[AnomalyDetection] Unhandled error:', err.message));
    }

    return res.status(201).json({
      success: true,
      data: transaction,
    });
  } catch (err) {
    console.error("Add Transaction Error:", err);
    return res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
exports.getTransactions = async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT * FROM transactions WHERE user_id = $1 ORDER BY date DESC",
      [req.user.id]
    );

    res.status(200).json(rows.map(mapTransaction));
  } catch (err) {
    console.error("Get Transactions Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
exports.deleteTransaction = async (req, res) => {
  try {
    const { rows } = await db.query(
      "DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING *",
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "No transaction found" });
    }

    // Background: Re-check budget alerts to clean up stale notifications
    // (spending dropped, so old threshold alerts may no longer be valid)
    if (rows[0].type === 'expense') {
      checkBudgetAlerts(req.user.id).catch(err => console.error('[BudgetAlert] Unhandled error:', err.message));
    }

    return res.status(200).json({
      success: true,
      message: "Transaction deleted",
    });
  } catch (err) {
    console.error("Delete Transaction Error:", err);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
exports.updateTransaction = async (req, res) => {
  try {
    console.log("DEBUG BACKEND UPDATE: incoming req.body:", req.body);
    const { type, amount, category, note, paymentMethod, date } = req.body;
    console.log("DEBUG BACKEND UPDATE: amount received:", amount);

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (type) { updates.push(`type = $${paramIndex++}`); values.push(type); }
    if (amount !== undefined) { 
        console.log("DEBUG BACKEND UPDATE: updating amount to:", amount);
        updates.push(`amount = $${paramIndex++}`); 
        values.push(amount); 
    }
    if (category) { updates.push(`category = $${paramIndex++}`); values.push(encrypt(category)); }
    if (note !== undefined) { updates.push(`note = $${paramIndex++}`); values.push(encrypt(note)); }
    if (paymentMethod) { updates.push(`payment_method = $${paramIndex++}`); values.push(paymentMethod); }
    if (date) { updates.push(`date = $${paramIndex++}`); values.push(date); }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    values.push(req.params.id, req.user.id);

    console.log("DEBUG BACKEND UPDATE: query values:", values);
    const { rows } = await db.query(
      `UPDATE transactions SET ${updates.join(", ")} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
      values
    );
    console.log("DEBUG BACKEND UPDATE: DB returned row:", rows[0]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const transaction = mapTransaction(rows[0]);

    // Background: Check budget alerts if amount or category changed on an expense
    if (type === 'expense' || rows[0].type === 'expense') {
      checkBudgetAlerts(req.user.id).catch(err => console.error('[BudgetAlert] Unhandled error:', err.message));
    }

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (err) {
    console.error("Update Transaction Error:", err);
    return res.status(500).json({ message: "Server Error" });
  }
};