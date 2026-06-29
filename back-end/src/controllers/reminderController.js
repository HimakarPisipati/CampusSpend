const db = require("../config/db");
const { encrypt, decrypt, encryptFields, decryptFields } = require("../config/encryption");

// Fields to encrypt
const ENCRYPTED_FIELDS = ["title", "description"];

function mapReminder(row) {
  const d = decryptFields(row, ENCRYPTED_FIELDS);
  return {
    _id: d.id,
    user: d.user_id,
    title: d.title,
    amount: Number(d.amount),
    description: d.description,
    reminderDate: d.reminder_date,
    isRecurring: d.is_recurring,
    isPaid: d.is_paid,
    lastNotifiedAt: d.last_notified_at,
    createdAt: d.created_at,
  };
}

// @desc    Get all reminders for user
// @route   GET /api/reminders
// @access  Private
exports.getReminders = async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT * FROM reminders WHERE user_id = $1 ORDER BY reminder_date ASC",
      [req.user.id]
    );
    res.status(200).json(rows.map(mapReminder));
  } catch (err) {
    console.error("Get Reminders Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Add a reminder
// @route   POST /api/reminders
// @access  Private
exports.addReminder = async (req, res) => {
  try {
    const { title, amount, description, reminderDate, isRecurring } = req.body;

    if (!title || !amount || !reminderDate) {
      return res.status(400).json({ message: "Title, amount, and date are required" });
    }

    const { rows } = await db.query(
      `INSERT INTO reminders (user_id, title, amount, description, reminder_date, is_recurring)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.user.id,
        encrypt(title),
        amount,
        encrypt(description || ""),
        new Date(reminderDate).toISOString(),
        isRecurring || false,
      ]
    );

    res.status(201).json({ success: true, data: mapReminder(rows[0]) });
  } catch (err) {
    console.error("Add Reminder Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Update a reminder (mark paid, edit, etc.)
// @route   PUT /api/reminders/:id
// @access  Private
exports.updateReminder = async (req, res) => {
  try {
    // first fetching the current reminder to check if it's recurring
    const { rows: currentRows } = await db.query(
      "SELECT * FROM reminders WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );

    if (currentRows.length === 0) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    const currentReminder = currentRows[0];

    // If it's recurring and being marked as paid, we advance the date immediately
    // to stage the next month's reminder.
    if (req.body.isPaid === true && (currentReminder.is_recurring || req.body.isRecurring === true)) {
      const d = new Date(currentReminder.reminder_date);
      const targetDay = d.getDate();
      d.setMonth(d.getMonth() + 1);
      
      // If the day overflowed (e.g., Jan 31 -> March 3), snap to the last day of the correct month
      if (d.getDate() !== targetDay) {
        d.setDate(0);
      }
      
      req.body.reminderDate = d.toISOString();
      req.body.isPaid = false; // Reset to unpaid for the next month
    }

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (req.body.title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      values.push(encrypt(req.body.title));
    }
    if (req.body.amount !== undefined) {
      updates.push(`amount = $${paramIndex++}`);
      values.push(req.body.amount);
    }
    if (req.body.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(encrypt(req.body.description));
    }
    if (req.body.reminderDate !== undefined) {
      updates.push(`reminder_date = $${paramIndex++}`);
      values.push(new Date(req.body.reminderDate).toISOString());
    }
    if (req.body.isRecurring !== undefined) {
      updates.push(`is_recurring = $${paramIndex++}`);
      values.push(req.body.isRecurring);
    }
    if (req.body.isPaid !== undefined) {
      updates.push(`is_paid = $${paramIndex++}`);
      values.push(req.body.isPaid);
    }
    if (req.body.lastNotifiedAt !== undefined) {
      updates.push(`last_notified_at = $${paramIndex++}`);
      values.push(req.body.lastNotifiedAt);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    values.push(req.params.id, req.user.id);

    const { rows } = await db.query(
      `UPDATE reminders SET ${updates.join(", ")} WHERE id = $${paramIndex++} AND user_id = $${paramIndex} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    res.status(200).json({ success: true, data: mapReminder(rows[0]) });
  } catch (err) {
    console.error("Update Reminder Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Delete a reminder
// @route   DELETE /api/reminders/:id
// @access  Private
exports.deleteReminder = async (req, res) => {
  try {
    const { rows } = await db.query(
      "DELETE FROM reminders WHERE id = $1 AND user_id = $2 RETURNING *",
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    res.status(200).json({ success: true, message: "Reminder deleted" });
  } catch (err) {
    console.error("Delete Reminder Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};
