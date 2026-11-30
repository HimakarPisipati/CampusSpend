const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware'); 

// ✅ Import the NEW functions we just created in the controller
const { 
  getBudgets, 
  addBudget, 
  updateBudget, 
  deleteBudget,
  checkAndSettleRollover
} = require('../controllers/budgetController');

// All routes are protected
router.use(auth);

// ✅ Route: Settle / Check Rollover surplus
router.post('/rollover-check', checkAndSettleRollover);
router.post('/settle-rollover', checkAndSettleRollover);

// ✅ Route: GET all budgets & POST new budget
router.route('/')
  .get(getBudgets)
  .post(addBudget);

// ✅ Route: PUT update specific budget & DELETE specific budget
router.route('/:id')
  .put(updateBudget)
  .delete(deleteBudget);

module.exports = router;