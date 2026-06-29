const db = require("../config/db");
const jwt = require("jsonwebtoken");

// @desc    Get dashboard statistics for admin
// @route   GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    // 1. Total Users Count
    const { rows: userCounts } = await db.query(
      "SELECT user_mode, COUNT(*) as count FROM users WHERE role != 'admin' OR role IS NULL GROUP BY user_mode"
    );

    // 2. Total Transactions Today
    const { rows: transToday } = await db.query(
      "SELECT COUNT(*) as count, SUM(CAST(amount AS NUMERIC)) as total_amount FROM transactions WHERE date >= CURRENT_DATE"
    );

    // 3. System Record Counts
    const { rows: tableCounts } = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM transactions) as transactions,
        (SELECT COUNT(*) FROM budgets) as budgets,
        (SELECT COUNT(*) FROM savings_goals) as goals,
        (SELECT COUNT(*) FROM reviews) as reviews,
        (SELECT COUNT(*) FROM support_tickets) as support
    `);

    // 4. Recent Signups (Anonymized)
    const { rows: recentSignups } = await db.query(
      "SELECT user_mode, country, created_at FROM users WHERE role != 'admin' OR role IS NULL ORDER BY created_at DESC LIMIT 5"
    );

    res.status(200).json({
      users: userCounts,
      today: transToday[0],
      records: tableCounts[0],
      recentSignups: recentSignups,
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT id, name, email, user_mode, role, country, currency, created_at FROM users WHERE role != 'admin' OR role IS NULL ORDER BY created_at DESC"
    );
    res.status(200).json(rows);
  } catch (error) {
    console.error("Admin Users Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get all reviews
// @route   GET /api/admin/reviews
exports.getAllReviews = async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT r.*, u.name as user_name, u.email as user_email 
      FROM reviews r 
      JOIN users u ON r.user_id = u.id 
      ORDER BY r.created_at DESC
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error("Admin Reviews Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent admin from deleting themselves
    if (id === req.user.id) {
      return res.status(400).json({ message: "You cannot delete your own admin account" });
    }

    const { rowCount } = await db.query("DELETE FROM users WHERE id = $1", [id]);
    
    if (rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Admin Delete User Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Get all support tickets
// @route   GET /api/admin/support
exports.getSupportTickets = async (req, res) => {
  try {
    const { rows } = await db.query("SELECT * FROM support_tickets ORDER BY created_at DESC");
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json(rows);
  } catch (error) {
    console.error("Admin Support Tickets Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Respond to a support ticket
// @route   PATCH /api/admin/support/:id
exports.respondToTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { response, status } = req.body;

    const { rows } = await db.query(
      "UPDATE support_tickets SET admin_response = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *",
      [response, status || 'resolved', id]
    );

    if (rows.length === 0) return res.status(404).json({ message: "Ticket not found" });

    res.status(200).json({ message: "Response sent", ticket: rows[0] });
  } catch (error) {
    console.error("Admin Ticket Response Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Broadcast notification to all users
// @route   POST /api/admin/broadcast
exports.broadcastNotification = async (req, res) => {
  try {
    const { title, message, type } = req.body;

    if (!title || !message) return res.status(400).json({ message: "Title and message are required" });

    // 1. Insert into announcements table (Persistent for Community page)
    await db.query(`
      INSERT INTO announcements (title, message, type)
      VALUES ($1, $2, $3)
    `, [title, message, type || 'info']);

    // 2. Insert for all users (For individual notification bells)
    await db.query(`
      INSERT INTO notifications (user_id, title, message, type)
      SELECT id, $1, $2, $3 FROM users
    `, [title, message, type || 'info']);

    res.status(200).json({ message: "Broadcast and Announcement sent successfully" });
  } catch (error) {
    console.error("Admin Broadcast Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Impersonate a user
// @route   POST /api/admin/impersonate/:id
exports.impersonateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const { rows } = await db.query("SELECT * FROM users WHERE id = $1", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });

    const user = rows[0];
    
    // Generate a new token for this user
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role || 'user' },
      process.env.JWT_SECRET,
      { expiresIn: "1h" } // Short lived impersonation token
    );

    res.status(200).json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        user_mode: user.user_mode, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error("Admin Impersonate Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
