const express = require("express");
const router = express.Router();
const multer = require("multer");
const auth = require("../middleware/authMiddleware");
const { scanReceipt, categorizeExpense, chatWithAI, categorizeGoalIcon } = require("../controllers/aiController");

// Multer setup for temporary image storage in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// 📷 Scan Receipt
router.post("/scan-receipt", auth, upload.single("receipt"), scanReceipt);

// 🏷️ Smart Categorization
router.post("/categorize", auth, categorizeExpense);

// 🤖 Chat with AI
router.post("/chat", auth, chatWithAI);

// 🎯 Smart Goal Categorization
router.post("/categorize-goal-icon", auth, categorizeGoalIcon);

// 🔍 Test AI Route
router.get("/test", (req, res) => {
  res.status(200).json({ message: "AI Routes are reachable! 🚀" });
});

module.exports = router;
