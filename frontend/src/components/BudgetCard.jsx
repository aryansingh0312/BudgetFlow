import { useState } from 'react';

const BudgetCard = ({ budget, onEdit, onDelete }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!budget) {
    return null;
  }

  const spent = budget.spent || 0;
  const limit = budget.limit || 0;
  const remaining = budget.remaining || 0;
  const percentage = budget.percentage || 0;

  // Determine status color based on percentage
  let statusColor = 'emerald'; // Safe (0-50%)
  let statusBg = 'bg-emerald-500/20';
  let statusText = 'text-emerald-400';
  let alertIcon = '✓';
  let alertMessage = 'On track';

  if (percentage >= 90) {
    // Critical (90%+)
    statusColor = 'rose';
    statusBg = 'bg-rose-500/20';
    statusText = 'text-rose-400';
    alertIcon = '⚠';
    alertMessage = 'Exceeded budget!';
  } else if (percentage >= 75) {
    // Warning (75-89%)
    statusColor = 'amber';
    statusBg = 'bg-amber-500/20';
    statusText = 'text-amber-400';
    alertIcon = '!';
    alertMessage = 'Approaching limit';
  }

  const formatCurrency = (value) => {
    return (value ?? 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="rounded-2xl bg-gray-900 border border-white/10 p-6 hover:border-white/20 transition-all">
      {/* Header with title and actions */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-white">Monthly Budget</h2>
          <p className="text-sm text-gray-400 mt-1">
            {new Date(budget.year, budget.month - 1).toLocaleDateString('en-IN', {
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-400 text-sm font-medium hover:bg-indigo-500/30 transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-400 text-sm font-medium hover:bg-rose-500/30 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      <div className={`rounded-lg ${statusBg} p-4 mb-6 border border-white/10 flex items-center gap-3`}>
        <div className={`text-xl ${statusText}`}>{alertIcon}</div>
        <div>
          <p className={`font-semibold ${statusText}`}>{alertMessage}</p>
          <p className="text-sm text-gray-400">
            {remaining < 0
              ? `You've exceeded by ₹${formatCurrency(Math.abs(remaining))}`
              : `₹${formatCurrency(remaining)} remaining`}
          </p>
        </div>
      </div>

      {/* Budget Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg bg-gray-800/50 p-4 border border-white/5">
          <p className="text-xs text-gray-400 mb-2">Spent</p>
          <p className="text-xl font-bold text-white">₹{formatCurrency(spent)}</p>
        </div>
        <div className="rounded-lg bg-gray-800/50 p-4 border border-white/5">
          <p className="text-xs text-gray-400 mb-2">Limit</p>
          <p className="text-xl font-bold text-white">₹{formatCurrency(limit)}</p>
        </div>
        <div className="rounded-lg bg-gray-800/50 p-4 border border-white/5">
          <p className="text-xs text-gray-400 mb-2">Remaining</p>
          <p className={`text-xl font-bold ${remaining < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
            ₹{formatCurrency(Math.abs(remaining))}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-300">Budget Usage</p>
          <p className={`text-sm font-semibold ${statusText}`}>{percentage}%</p>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden border border-white/5">
          <div
            className={`h-full bg-gradient-to-r transition-all duration-500 ${
              percentage >= 90
                ? 'from-rose-500 to-rose-600'
                : percentage >= 75
                ? 'from-amber-500 to-amber-600'
                : 'from-emerald-500 to-emerald-600'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Note */}
      {budget.note && (
        <div className="text-sm text-gray-400 italic border-t border-white/10 pt-4">
          <p className="text-xs text-gray-500 mb-1">Note:</p>
          <p>{budget.note}</p>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 rounded-lg">
          <div className="bg-gray-900 rounded-lg p-6 border border-white/10 max-w-sm">
            <h3 className="text-lg font-semibold text-white mb-2">Delete Budget?</h3>
            <p className="text-gray-400 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete(budget._id);
                  setShowDeleteConfirm(false);
                }}
                className="flex-1 px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-medium transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetCard;
