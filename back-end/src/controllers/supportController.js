const db = require("../config/db");

// @desc    Submit a support ticket
// @route   POST /api/support/submit
exports.submitTicket = async (req, res) => {
  try {
    const { name, email, subject, message, user_id } = req.body;
    
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const { rows } = await db.query(
      "INSERT INTO support_tickets (name, email, subject, message, user_id, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [name, email, subject, message, user_id && user_id !== "" ? user_id : null, 'pending']
    );

    res.status(201).json({ message: "Message sent successfully", ticket: rows[0] });
  } catch (error) {
    console.error("Support Ticket Submit Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get user's support tickets with replies
// @route   GET /api/support/my-tickets
exports.getUserTickets = async (req, res) => {
  try {
    const userId = req.user.id;
    const { rows } = await db.query(
      "SELECT * FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    res.status(200).json(rows);
  } catch (error) {
    console.error("Fetch User Tickets Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getAnnouncements = async (req, res) => {
  try {
    const { rows } = await db.query("SELECT * FROM announcements ORDER BY created_at DESC");
    res.status(200).json(rows);
  } catch (error) {
    console.error("Fetch Announcements Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
