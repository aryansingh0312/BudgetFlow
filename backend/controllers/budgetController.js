const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get current month's budget
// @route   GET /api/budgets/current
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getCurrentBudget = async (req, res, next) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const budget = await Budget.findOne({
      userId: req.user.id,
      month,
      year,
    });

    if (!budget) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No budget set for current month',
      });
    }

    // Get total expenses for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const expenses = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'expense',
          date: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    const spent = expenses.length > 0 ? expenses[0].total : 0;
    const remaining = budget.limit - spent;
    const percentage = (spent / budget.limit) * 100;

    res.status(200).json({
      success: true,
      data: {
        _id: budget._id,
        limit: budget.limit,
        spent,
        remaining,
        percentage: Math.round(percentage),
        month: budget.month,
        year: budget.year,
        note: budget.note,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get budget for a specific month/year
// @route   GET /api/budgets/:month/:year
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getBudgetByMonth = async (req, res, next) => {
  try {
    const { month, year } = req.params;

    const budget = await Budget.findOne({
      userId: req.user.id,
      month: parseInt(month),
      year: parseInt(year),
    });

    if (!budget) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No budget set for this month',
      });
    }

    // Get total expenses for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const expenses = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'expense',
          date: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    const spent = expenses.length > 0 ? expenses[0].total : 0;
    const remaining = budget.limit - spent;
    const percentage = (spent / budget.limit) * 100;

    res.status(200).json({
      success: true,
      data: {
        _id: budget._id,
        limit: budget.limit,
        spent,
        remaining,
        percentage: Math.round(percentage),
        month: budget.month,
        year: budget.year,
        note: budget.note,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Set or update budget for a month
// @route   POST /api/budgets
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const setBudget = async (req, res, next) => {
  try {
    const { limit, month, year, note } = req.body;

    // Validate month and year
    if (!month || !year || month < 1 || month > 12) {
      res.status(400);
      return next(new Error('Invalid month or year'));
    }

    // Try to update, if not found, create new
    let budget = await Budget.findOneAndUpdate(
      {
        userId: req.user.id,
        month,
        year,
      },
      { limit, note },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Budget set successfully',
      data: budget,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!budget) {
      res.status(404);
      return next(new Error('Budget not found'));
    }

    res.status(200).json({
      success: true,
      message: 'Budget deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all budgets for the user
// @route   GET /api/budgets
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getAllBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.user.id }).sort({ year: -1, month: -1 });

    res.status(200).json({
      success: true,
      count: budgets.length,
      data: budgets,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCurrentBudget,
  getBudgetByMonth,
  setBudget,
  deleteBudget,
  getAllBudgets,
};
