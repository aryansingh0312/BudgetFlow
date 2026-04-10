const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
} = require('../controllers/transactionController');

// All transaction routes require authentication
router.use(protect);

// ─── Summary (must be before /:id to avoid route conflict) ────────────────────
router.get('/summary', getTransactionSummary);

// ─── Collection Routes ────────────────────────────────────────────────────────
router.route('/')
  .get(getTransactions)     // GET  /api/transactions
  .post(createTransaction); // POST /api/transactions

// ─── Single Resource Routes ───────────────────────────────────────────────────
router.route('/:id')
  .get(getTransactionById)     // GET    /api/transactions/:id
  .put(updateTransaction)      // PUT    /api/transactions/:id
  .delete(deleteTransaction);  // DELETE /api/transactions/:id

module.exports = router;
