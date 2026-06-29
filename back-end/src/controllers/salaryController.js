const db = require("../config/db");
const { encrypt, decrypt, decryptFields } = require("../config/encryption");

// Fields to encrypt in salary_entries table
const ENCRYPTED_FIELDS = ["month", "gross_salary", "pf", "tax", "insurance", "other_deductions", "net_salary"];

// Helper: Map DB row to API response
function mapSalary(row) {
    const d = decryptFields(row, ENCRYPTED_FIELDS);
    const gross = Number(d.gross_salary) || 0;
    const pfVal = Number(d.pf) || 0;
    const taxVal = Number(d.tax) || 0;
    const insVal = Number(d.insurance) || 0;
    const otherVal = Number(d.other_deductions) || 0;
    return {
        _id: d.id,
        user: d.user_id,
        month: d.month,
        grossSalary: gross,
        pf: pfVal,
        tax: taxVal,
        insurance: insVal,
        otherDeductions: otherVal,
        netSalary: gross - pfVal - taxVal - insVal - otherVal,
        createdAt: d.created_at,
    };
}

// @desc    Add or update salary entry (upsert by month)
// @route   POST /api/salary
// @access  Private
exports.addSalary = async (req, res) => {
    try {
        const { month, grossSalary, pf, tax, insurance, otherDeductions } = req.body;

        if (!month || grossSalary === undefined) {
            return res.status(400).json({ message: "Month and gross salary are required" });
        }

        // Since month is encrypted, we can't use ON CONFLICT anymore
        // Check for existing entry by decrypting
        const { rows: existing } = await db.query(
            "SELECT * FROM salary_entries WHERE user_id = $1",
            [req.user.id]
        );

        const existingEntry = existing.find(e => decrypt(e.month) === month);

        if (existingEntry) {
            // Update existing entry
            const { rows } = await db.query(
                `UPDATE salary_entries SET 
                    gross_salary = $1, pf = $2, tax = $3, insurance = $4, other_deductions = $5
                 WHERE id = $6 AND user_id = $7
                 RETURNING *`,
                [encrypt(grossSalary), encrypt(pf || 0), encrypt(tax || 0), encrypt(insurance || 0), encrypt(otherDeductions || 0), existingEntry.id, req.user.id]
            );

            return res.status(200).json({
                success: true,
                data: mapSalary(rows[0]),
            });
        }

        // Insert new entry
        const { rows } = await db.query(
            `INSERT INTO salary_entries (user_id, month, gross_salary, pf, tax, insurance, other_deductions)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [req.user.id, encrypt(month), encrypt(grossSalary), encrypt(pf || 0), encrypt(tax || 0), encrypt(insurance || 0), encrypt(otherDeductions || 0)]
        );

        return res.status(201).json({
            success: true,
            data: mapSalary(rows[0]),
        });
    } catch (err) {
        console.error("Add Salary Error:", err);
        return res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Get all salary entries
// @route   GET /api/salary
// @access  Private
exports.getSalaries = async (req, res) => {
    try {
        const { rows } = await db.query(
            "SELECT * FROM salary_entries WHERE user_id = $1",
            [req.user.id]
        );

        res.status(200).json(rows.map(mapSalary));
    } catch (err) {
        console.error("Get Salaries Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Update salary entry
// @route   PUT /api/salary/:id
// @access  Private
exports.updateSalary = async (req, res) => {
    try {
        const { month, grossSalary, pf, tax, insurance, otherDeductions } = req.body;

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (month) { updates.push(`month = $${paramIndex++}`); values.push(encrypt(month)); }
        if (grossSalary !== undefined) { updates.push(`gross_salary = $${paramIndex++}`); values.push(encrypt(grossSalary)); }
        if (pf !== undefined) { updates.push(`pf = $${paramIndex++}`); values.push(encrypt(pf)); }
        if (tax !== undefined) { updates.push(`tax = $${paramIndex++}`); values.push(encrypt(tax)); }
        if (insurance !== undefined) { updates.push(`insurance = $${paramIndex++}`); values.push(encrypt(insurance)); }
        if (otherDeductions !== undefined) { updates.push(`other_deductions = $${paramIndex++}`); values.push(encrypt(otherDeductions)); }

        if (updates.length === 0) {
            return res.status(400).json({ message: "No fields to update" });
        }

        values.push(req.params.id, req.user.id);

        const { rows } = await db.query(
            `UPDATE salary_entries SET ${updates.join(", ")} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
            values
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Salary entry not found" });
        }

        return res.status(200).json({
            success: true,
            data: mapSalary(rows[0]),
        });
    } catch (err) {
        console.error("Update Salary Error:", err);
        return res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Delete salary entry
// @route   DELETE /api/salary/:id
// @access  Private
exports.deleteSalary = async (req, res) => {
    try {
        const { rows } = await db.query(
            "DELETE FROM salary_entries WHERE id = $1 AND user_id = $2 RETURNING *",
            [req.params.id, req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Salary entry not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Salary entry deleted",
        });
    } catch (err) {
        console.error("Delete Salary Error:", err);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
};
