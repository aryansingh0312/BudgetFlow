import { useState, useEffect } from 'react';

const BudgetModal = ({ isOpen, onClose, onSubmit, initialBudget, isLoading }) => {
  const [limit, setLimit] = useState('');
  const [note, setNote] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialBudget) {
      setLimit(initialBudget.limit);
      setNote(initialBudget.note || '');
      setMonth(initialBudget.month);
      setYear(initialBudget.year);
    } else {
      setLimit('');
      setNote('');
      setMonth(new Date().getMonth() + 1);
      setYear(new Date().getFullYear());
    }
    setError('');
  }, [initialBudget, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!limit || parseFloat(limit) <= 0) {
      setError('Please enter a valid budget limit');
      return;
    }

    try {
      await onSubmit({
        limit: parseFloat(limit),
        month: parseInt(month),
        year: parseInt(year),
        note,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to set budget');
    }
  };

  if (!isOpen) return null;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-gray-900 rounded-2xl border border-white/10 max-w-md w-full mx-4 p-6 shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-6">
          {initialBudget ? 'Edit Budget' : 'Set Monthly Budget'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Month & Year */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Month
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
                className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:border-indigo-500 focus:outline-none transition-colors"
              >
                {monthNames.map((m, idx) => (
                  <option key={idx} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white focus:border-indigo-500 focus:outline-none transition-colors"
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Budget Limit */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Monthly Spending Limit (₹)
            </label>
            <input
              type="number"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Enter budget limit"
              min="0"
              step="0.01"
              className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">You'll get alerts at 75% and 90%</p>
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Note (Optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note for this budget..."
              maxLength="200"
              rows="3"
              className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-white/10 text-white placeholder-gray-500 focus:border-indigo-500 focus:outline-none transition-colors resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">{note.length}/200</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg bg-rose-500/20 border border-rose-500/50 p-3">
              <p className="text-sm text-rose-400">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white font-medium transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BudgetModal;
