const express = require("express");
const router = express.Router();
const {
  getReminders,
  addReminder,
  updateReminder,
  deleteReminder,
} = require("../controllers/reminderController");

const auth = require("../middleware/authMiddleware");

router.route("/").get(auth, getReminders).post(auth, addReminder);
router.route("/:id").put(auth, updateReminder).delete(auth, deleteReminder);

module.exports = router;
