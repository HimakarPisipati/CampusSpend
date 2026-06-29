const express = require("express");
const router = express.Router();
const { getStats, getAllUsers, getAllReviews, deleteUser, getSupportTickets, respondToTicket, broadcastNotification, impersonateUser } = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// All admin routes are protected by both auth and admin check
router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/stats", getStats);
router.get("/users", getAllUsers);
router.get("/reviews", getAllReviews);
router.delete("/users/:id", deleteUser);
router.post("/impersonate/:id", impersonateUser);
router.get("/support", getSupportTickets);
router.patch("/support/:id", respondToTicket);
router.post("/broadcast", broadcastNotification);

module.exports = router;
