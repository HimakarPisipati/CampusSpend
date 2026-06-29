const express = require("express");
const router = express.Router();
const { chatWithAI } = require("../controllers/chatController");
const auth = require("../middleware/authMiddleware");

// @route   POST /api/ai/chat
// @desc    Chat with financial AI assistant
// @access  Private
router.post("/chat", auth, chatWithAI);

module.exports = router;
