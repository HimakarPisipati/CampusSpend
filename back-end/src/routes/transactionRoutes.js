const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  addTransaction,
  getTransactions,
  deleteTransaction,
  updateTransaction,
} = require("../controllers/transactionController");

// Add transaction
router.post("/", auth, addTransaction);

// Get transactions
router.get("/", auth, getTransactions);

// Update transaction
router.put("/:id", auth, updateTransaction);

// Delete transaction
router.delete("/:id", auth, deleteTransaction);

module.exports = router;
