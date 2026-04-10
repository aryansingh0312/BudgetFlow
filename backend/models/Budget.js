const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    // ── Owner ────────────────────────────────────────────────────────────────
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Budget must belong to a user'],
      index: true,
    },

    // ── Budget Amount ────────────────────────────────────────────────────────
    limit: {
      type: Number,
      required: [true, 'Please provide a budget limit'],
      min: [0.01, 'Budget limit must be greater than 0'],
    },

    // ── Month & Year ─────────────────────────────────────────────────────────
    month: {
      type: Number,
      required: [true, 'Please specify the month (1-12)'],
      min: 1,
      max: 12,
    },

    year: {
      type: Number,
      required: [true, 'Please specify the year'],
      min: 2000,
      max: 2099,
    },

    // ── Optional Notes ───────────────────────────────────────────────────────
    note: {
      type: String,
      trim: true,
      maxlength: [200, 'Note cannot exceed 200 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Index to prevent duplicate budgets for the same user/month/year
budgetSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
