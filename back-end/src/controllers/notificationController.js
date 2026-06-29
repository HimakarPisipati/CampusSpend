const db = require("../config/db");

// @desc    Get all notifications for user
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50",
      [req.user.id]
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error("Get Notifications Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    res.status(200).json({ success: true });
  } catch (err) {
    console.error("Mark Read Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res) => {
  try {
    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE user_id = $1",
      [req.user.id]
    );
    res.status(200).json({ success: true });
  } catch (err) {
    console.error("Mark All Read Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// Internal utility to add a notification
exports.createNotification = async (userId, title, message, type = 'info', emailSent = false) => {
  try {
    await db.query(
      `INSERT INTO notifications (user_id, title, message, type, email_sent)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, title, message, type, emailSent]
    );
  } catch (err) {
    console.error("Internal Create Notification Error:", err);
  }
};
