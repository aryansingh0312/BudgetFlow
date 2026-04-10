const Transaction = require('../models/Transaction');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all transactions for the logged-in user
// @route   GET /api/transactions
// @access  Private
// Query params: type, category, startDate, endDate, sort (asc|desc)
// ─────────────────────────────────────────────────────────────────────────────
const getTransactions = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, sort } = req.query;

    // Always scope to the authenticated user
    const filter = { userId: req.user.id };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    const sortOption = sort === 'asc' ? { date: 1 } : { date: -1 };

    const transactions = await Transaction.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a single transaction by ID (must belong to logged-in user)
// @route   GET /api/transactions/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!transaction) {
      res.status(404);
      return next(new Error('Transaction not found'));
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new transaction
// @route   POST /api/transactions
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const createTransaction = async (req, res, next) => {
  try {
    const { amount, type, category, date, note } = req.body;

    const transaction = await Transaction.create({
      userId: req.user.id, // always use authenticated user's ID
      amount,
      type,
      category,
      date,
      note,
    });

    res.status(201).json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a transaction (must belong to logged-in user)
// @route   PUT /api/transactions/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateTransaction = async (req, res, next) => {
  try {
    // Prevent overriding userId from the request body
    delete req.body.userId;

    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      res.status(404);
      return next(new Error('Transaction not found'));
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a transaction (must belong to logged-in user)
// @route   DELETE /api/transactions/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!transaction) {
      res.status(404);
      return next(new Error('Transaction not found'));
    }

    res.status(200).json({ success: true, message: 'Transaction deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get financial summary for the logged-in user
// @route   GET /api/transactions/summary
// @access  Private
// Returns: totalIncome, totalExpense, balance, breakdown by category
// ─────────────────────────────────────────────────────────────────────────────
const getTransactionSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Aggregate totals grouped by type
    const typeSummary = await Transaction.aggregate([
      { $match: { userId: new (require('mongoose').Types.ObjectId)(userId) } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    typeSummary.forEach(({ _id, total }) => {
      if (_id === 'income')  totalIncome  = total;
      if (_id === 'expense') totalExpense = total;
    });

    // Aggregate breakdown by category (for expense only, most useful)
    const categoryBreakdown = await Transaction.aggregate([
      { $match: { userId: new (require('mongoose').Types.ObjectId)(userId), type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
        expenseByCategory: categoryBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
};
