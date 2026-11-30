const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const savingsController = require('../controllers/savingsController');

// All routes are protected by 'auth' middleware
router.get('/', auth, savingsController.getGoals);
router.post('/', auth, savingsController.createGoal);
router.put('/:id', auth, savingsController.updateGoal);
router.delete('/:id', auth, savingsController.deleteGoal);

// New features for month filter, primary selection, and sweep
router.get('/stats/monthly', auth, savingsController.getMonthlyStats);
router.post('/sweep', auth, savingsController.sweepBudget);
router.post('/goals/:id/set-primary', auth, savingsController.setPrimaryGoal);

module.exports = router;