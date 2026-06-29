const db = require("../config/db");
const { encrypt, decrypt, decryptFields } = require("../config/encryption");

// Fields to encrypt in dues table
const ENCRYPTED_FIELDS = ["person_name", "description"];

// Helper: Map DB row to API response
function mapDue(row) {
    const d = decryptFields(row, ENCRYPTED_FIELDS);
    return {
        _id: d.id,
        userId: d.user_id,
        type: d.type,
        personName: d.person_name,
        description: d.description,
        amount: Number(d.amount),
        date: d.date,
        settled: d.settled,
        paymentMethod: d.payment_method,
        reminderAt: d.reminder_at,
        createdAt: d.created_at,
    };
}

// @desc    Get all dues
// @route   GET /api/dues
// @access  Private
exports.getDues = async (req, res) => {
    try {
        const { rows } = await db.query(
            "SELECT * FROM dues WHERE user_id = $1 ORDER BY created_at DESC",
            [req.user.id]
        );

        res.status(200).json(rows.map(mapDue));
    } catch (err) {
        console.error("Get Dues Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Add a due
// @route   POST /api/dues
// @access  Private
exports.addDue = async (req, res) => {
    try {
        const { type, personName, description, amount, date, paymentMethod, reminderAt } = req.body;

        if (!type || !personName || !amount) {
            return res.status(400).json({ message: "Type, person name, and amount are required" });
        }

        const { rows } = await db.query(
            `INSERT INTO dues (user_id, type, person_name, description, amount, date, payment_method, reminder_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [
                req.user.id, 
                type, 
                encrypt(personName), 
                encrypt(description || ""), 
                amount, 
                date || new Date().toISOString(), 
                paymentMethod || null,
                reminderAt || null
            ]
        );

        res.status(201).json({ success: true, data: mapDue(rows[0]) });
    } catch (err) {
        console.error("Add Due Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Update a due
// @route   PUT /api/dues/:id
// @access  Private
exports.updateDue = async (req, res) => {
    try {
        const { type, personName, description, amount, date, settled, paymentMethod, reminderAt } = req.body;

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (type) { updates.push(`type = $${paramIndex++}`); values.push(type); }
        if (personName) { updates.push(`person_name = $${paramIndex++}`); values.push(encrypt(personName)); }
        if (description !== undefined) { updates.push(`description = $${paramIndex++}`); values.push(encrypt(description)); }
        if (amount !== undefined) { updates.push(`amount = $${paramIndex++}`); values.push(amount); }
        if (date) { updates.push(`date = $${paramIndex++}`); values.push(date); }
        if (settled !== undefined) { updates.push(`settled = $${paramIndex++}`); values.push(settled); }
        if (paymentMethod !== undefined) { updates.push(`payment_method = $${paramIndex++}`); values.push(paymentMethod); }
        if (reminderAt !== undefined) { updates.push(`reminder_at = $${paramIndex++}`); values.push(reminderAt); }

        if (updates.length === 0) {
            return res.status(400).json({ message: "No fields to update" });
        }

        values.push(req.params.id, req.user.id);

        const { rows } = await db.query(
            `UPDATE dues SET ${updates.join(", ")} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
            values
        );

        if (rows.length === 0) {
            return res.status(400).json({ message: "Due not found" });
        }

        res.status(200).json({ success: true, data: mapDue(rows[0]) });
    } catch (err) {
        console.error("Update Due Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Delete a due
// @route   DELETE /api/dues/:id
// @access  Private
exports.deleteDue = async (req, res) => {
    try {
        const { rows } = await db.query(
            "DELETE FROM dues WHERE id = $1 AND user_id = $2 RETURNING *",
            [req.params.id, req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Due not found" });
        }

        res.status(200).json({ success: true, message: "Due deleted" });
    } catch (err) {
        console.error("Delete Due Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};
