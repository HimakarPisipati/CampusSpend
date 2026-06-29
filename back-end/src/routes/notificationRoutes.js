const express = require("express");
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead } = require("../controllers/notificationController");
const { checkBudgetAlerts } = require("../utils/budgetAlerts");
const auth = require("../middleware/authMiddleware");

router.get("/", auth, getNotifications);
router.put("/read-all", auth, markAllAsRead);
router.put("/:id/read", auth, markAsRead);

// @desc    Manually trigger budget alert check for the authenticated user
// @route   POST /api/notifications/test-budget-alerts
// @access  Private
router.post("/test-budget-alerts", auth, async (req, res) => {
  try {
    console.log(`[TestBudgetAlerts] Manual trigger for user ${req.user.id}`);
    await checkBudgetAlerts(req.user.id);
    res.status(200).json({ success: true, message: "Budget alert check completed. Check your email and notifications." });
  } catch (err) {
    console.error("[TestBudgetAlerts] Error:", err);
    res.status(500).json({ message: "Failed to check budget alerts" });
  }
});

module.exports = router;
