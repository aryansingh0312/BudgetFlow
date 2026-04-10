const express = require('express');
const router = express.Router();

const {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
} = require('../controllers/expenseController');

// Summary route must come BEFORE /:id to avoid route conflict
router.get('/summary', getExpenseSummary);

router.route('/').get(getExpenses).post(createExpense);

router.route('/:id').get(getExpenseById).put(updateExpense).delete(deleteExpense);

module.exports = router;
