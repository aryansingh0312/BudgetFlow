const mongoose = require('mongoose');

const CATEGORIES = [
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'Health',
  'Utilities',
  'Rent',
  'Education',
  'Travel',
  'Salary',
  'Freelance',
  'Investment',
  'Gift',
  'Other',
];

const transactionSchema = new mongoose.Schema(
  {
    // ── Owner ────────────────────────────────────────────────────────────────
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Transaction must belong to a user'],
      index: true,
    },

    // ── Core Fields ───────────────────────────────────────────────────────────
    amount: {
      type: Number,
      required: [true, 'Please provide a transaction amount'],
      min: [0.01, 'Amount must be greater than 0'],
    },

    type: {
      type: String,
      required: [true, 'Please specify transaction type'],
      enum: {
        values: ['income', 'expense'],
        message: 'Type must be either "income" or "expense"',
      },
    },

    category: {
      type: String,
      required: [true, 'Please specify a category'],
      enum: {
        values: CATEGORIES,
        message: `Category must be one of: ${CATEGORIES.join(', ')}`,
      },
      default: 'Other',
    },

    date: {
      type: Date,
      required: [true, 'Please provide the transaction date'],
      default: Date.now,
    },

    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// ── Compound index for efficient per-user, date-sorted queries ─────────────────
transactionSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
