const express = require("express");
const router = express.Router();
const { submitTicket, getUserTickets, getAnnouncements } = require("../controllers/supportController");
const authMiddleware = require("../middleware/authMiddleware");

// Public submit
router.post("/", submitTicket);

// Public announcements
router.get("/announcements", getAnnouncements);

// Private fetch (Requires auth)
router.get("/my-tickets", authMiddleware, getUserTickets);

module.exports = router;
