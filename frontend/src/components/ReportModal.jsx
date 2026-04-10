import { useState } from 'react';
import { generateReport } from '../utils/generateReport';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const currentYear  = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;
const YEARS = Array.from({ length: 3 }, (_, i) => currentYear - i);

const ReportModal = ({ isOpen, onClose, transactions, summary, budget, userName }) => {
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear]   = useState(currentYear);
  const [loading, setLoading] = useState(false);
  const [done, setDone]   = useState(false);
  const [fileName, setFileName] = useState('');

  if (!isOpen) return null;

  // Preview stats for selected period
  const periodTx = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });
  const inc = periodTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const exp = periodTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const sav = inc - exp;
  const fmt = (n) => n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  const handleDownload = async () => {
    setLoading(true);
    setDone(false);
    try {
      // Small delay so spinner renders before heavy PDF work blocks the thread
      await new Promise(r => setTimeout(r, 80));
      const name = generateReport({ transactions, summary, budget, userName, month, year });
      setFileName(name);
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setDone(false);
    setFileName('');
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-md rounded-2xl bg-gray-900 border border-white/10 shadow-2xl shadow-black/50 overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative px-6 py-5 border-b border-white/6 bg-linear-to-r from-indigo-500/10 to-purple-500/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500/30 to-purple-600/20 border border-indigo-500/20 flex items-center justify-center text-xl">
                📄
              </div>
              <div>
                <h2 className="text-white font-semibold text-base">Download Report</h2>
                <p className="text-gray-500 text-xs mt-0.5">Generate a PDF for any month</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-1.5 text-gray-600 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Month / Year select */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Month</label>
                <select
                  value={month}
                  onChange={e => { setMonth(Number(e.target.value)); setDone(false); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/4 border border-white/8 text-white text-sm
                    focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all appearance-none cursor-pointer"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', backgroundSize: '14px', paddingRight: '32px' }}
                >
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1} className="bg-gray-800">{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Year</label>
                <select
                  value={year}
                  onChange={e => { setYear(Number(e.target.value)); setDone(false); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/4 border border-white/8 text-white text-sm
                    focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all appearance-none cursor-pointer"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', backgroundSize: '14px', paddingRight: '32px' }}
                >
                  {YEARS.map(y => (
                    <option key={y} value={y} className="bg-gray-800">{y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preview stats */}
            <div className="rounded-xl bg-white/2 border border-white/6 p-4">
              <p className="text-xs text-gray-600 uppercase tracking-wider font-medium mb-3">
                Preview — {MONTHS[month - 1]} {year}
              </p>
              {periodTx.length === 0 ? (
                <p className="text-sm text-gray-600 text-center py-2">No transactions found for this period</p>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Income',   value: `₹${fmt(inc)}`, color: 'text-emerald-400' },
                    { label: 'Expenses', value: `₹${fmt(exp)}`, color: 'text-rose-400' },
                    { label: 'Savings',  value: `₹${fmt(sav)}`, color: sav >= 0 ? 'text-indigo-400' : 'text-rose-400' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="text-center">
                      <p className="text-[10px] text-gray-600 uppercase tracking-wide">{label}</p>
                      <p className={`text-sm font-semibold mt-0.5 ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                <p className="text-xs text-gray-600">{periodTx.length} transactions</p>
                <p className="text-xs text-gray-600">
                  {periodTx.filter(t => t.type === 'income').length} income ·{' '}
                  {periodTx.filter(t => t.type === 'expense').length} expenses
                </p>
              </div>
            </div>

            {/* What's included */}
            <div className="rounded-xl bg-indigo-500/5 border border-indigo-500/15 p-4">
              <p className="text-xs font-semibold text-indigo-400 mb-2">Report includes</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  '📊 Income & expense summary',
                  '💰 Net savings & savings rate',
                  '🏷️ Category breakdown',
                  '📋 Transaction list',
                  '🎯 Budget usage',
                  '📅 Monthly comparison',
                ].map(item => (
                  <div key={item} className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Success state */}
            {done && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <svg className="w-5 h-5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-emerald-400">Report downloaded!</p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{fileName}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-2.5 px-4 rounded-xl border border-white/8 text-gray-400 text-sm font-medium hover:text-white hover:bg-white/4 transition-all"
              >
                Close
              </button>
              <button
                onClick={handleDownload}
                disabled={loading || periodTx.length === 0}
                className="flex-1 py-2.5 px-4 rounded-xl bg-linear-to-r from-indigo-500 to-purple-600 text-white text-sm font-semibold
                  shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0
                  transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0
                  flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {done ? 'Download Again' : 'Download PDF'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReportModal;
