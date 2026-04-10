const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  getCurrentBudget,
  getBudgetByMonth,
  setBudget,
  deleteBudget,
  getAllBudgets,
} = require('../controllers/budgetController');

// All budget routes require authentication
router.use(protect);

// ─── Current Month Budget ─────────────────────────────────────────────────────
router.get('/current', getCurrentBudget);

// ─── Collection Routes ────────────────────────────────────────────────────────
router.route('/')
  .get(getAllBudgets)  // GET  /api/budgets
  .post(setBudget);    // POST /api/budgets

// ─── Month-specific budget (must be after /current) ───────────────────────────
router.get('/:month/:year', getBudgetByMonth); // GET /api/budgets/:month/:year

// ─── Delete budget ────────────────────────────────────────────────────────────
router.delete('/:id', deleteBudget); // DELETE /api/budgets/:id

module.exports = router;
