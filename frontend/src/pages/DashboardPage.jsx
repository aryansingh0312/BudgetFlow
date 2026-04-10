import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useTransactions from '../hooks/useTransactions';
import useBudget from '../hooks/useBudget';
import CategoryPieChart from '../components/CategoryPieChart';
import MonthlyBarChart, { getMonthlyData } from '../components/MonthlyBarChart';
import BudgetCard from '../components/BudgetCard';
import BudgetModal from '../components/BudgetModal';
import AIInsightsCard from '../components/AIInsightsCard';
import ReportModal from '../components/ReportModal';

// Utility function to format currency
const formatCurrency = (value) => {
  return (value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// Summary card component
const StatCard = ({ label, value, color, icon, trend }) => (
  <div className="group relative overflow-hidden rounded-2xl bg-gray-900 border border-white/7 p-6 transition-all duration-300 hover:border-white/15 hover:shadow-xl hover:shadow-black/20 hover:-translate-y-0.5 cursor-default">
    {/* Subtle top-border accent on hover */}
    <div className={`absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-indigo-500/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

    <div className="flex items-start justify-between mb-5">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${color} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
          trend > 0 ? 'bg-emerald-500/15 text-emerald-400' : trend < 0 ? 'bg-rose-500/15 text-rose-400' : 'bg-gray-500/15 text-gray-400'
        }`}>
          {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}%
        </div>
      )}
    </div>
    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">{label}</p>
    <p className="text-2xl font-heading font-700 text-white">₹{formatCurrency(value)}</p>
  </div>
);

// Category breakdown component
const CategoryBreakdown = ({ categories, total }) => {
  if (!categories || categories.length === 0) return null;

  return (
    <div className="rounded-2xl bg-gray-900 border border-white/10 p-6 hover:border-white/20 transition-all">
      <h2 className="text-lg font-semibold text-white mb-6">Spending by Category</h2>
      <div className="space-y-4">
        {categories.map((cat, idx) => {
          const pct = total ? Math.round((cat.total / total) * 100) : 0;
          const colors = ['bg-indigo-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500', 'bg-cyan-500'];
          const bgColor = colors[idx % colors.length];

          return (
            <div key={cat._id} className="group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${bgColor}`} />
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{cat._id}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">₹{formatCurrency(cat.total)}</p>
                  <p className="text-xs text-gray-500">{pct}%</p>
                </div>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${bgColor} rounded-full transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Transaction list item component
const TransactionItem = ({ transaction }) => {
  const isIncome = transaction.type === 'income';
  const icon = isIncome ? '📈' : '📉';
  const color = isIncome ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400';
  const amountColor = isIncome ? 'text-emerald-400' : 'text-red-400';

  return (
    <div className="flex items-center justify-between py-4 px-2 rounded-lg hover:bg-white/5 transition-colors group">
      <div className="flex items-center gap-4">
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center text-lg ${color} group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{transaction.category}</p>
          <p className="text-xs text-gray-500 mt-1">
            {transaction.note ? transaction.note : new Date(transaction.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-bold ${amountColor}`}>
          {isIncome ? '+' : '-'}₹{formatCurrency(transaction.amount)}
        </p>
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const { transactions, summary, loading, fetchTransactions, fetchSummary } = useTransactions();
  const { budget, loading: budgetLoading, error: budgetError, fetchBudget, updateBudget, deleteBudget } = useBudget();
  const [monthlyData, setMonthlyData] = useState([]);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useEffect(() => {
    // Fetch all transactions for charts (no limit)
    fetchTransactions({ sort: 'desc' });
    fetchSummary();
  }, [fetchTransactions, fetchSummary]);

  const handleBudgetSubmit = async (budgetData) => {
    try {
      await updateBudget(budgetData.limit, budgetData.month, budgetData.year, budgetData.note);
      await fetchBudget();
    } catch (error) {
      throw error;
    }
  };

  const handleBudgetDelete = async (budgetId) => {
    try {
      await deleteBudget(budgetId);
      await fetchBudget();
    } catch (error) {
      console.error('Failed to delete budget:', error);
    }
  };

  // Process transactions data for monthly chart
  useEffect(() => {
    if (transactions && transactions.length > 0) {
      const monthly = getMonthlyData(transactions);
      setMonthlyData(monthly);
    }
  }, [transactions]);

  const recent = transactions.slice(0, 5);
  const expensesByCategory = summary?.expenseByCategory || [];

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Page header */}
      <div className="border-b border-white/6 bg-gray-950 px-4 sm:px-6 lg:px-8 py-7">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-600 mb-1">Overview</p>
            <h1 className="font-heading text-3xl font-700 text-white">
              Good {getGreeting()},{' '}
              <span className="bg-linear-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                {user?.name?.split(' ')[0]}
              </span>{' '}👋
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-gray-600 hidden sm:block">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10
                text-indigo-400 text-sm font-medium hover:bg-indigo-500/20 hover:border-indigo-500/50
                hover:text-indigo-300 transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download Report
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <StatCard
            label="Total Balance"
            value={summary?.balance}
            icon="💰"
            color="bg-indigo-500/20"
            trend={12}
          />
          <StatCard
            label="Total Income"
            value={summary?.totalIncome}
            icon="📈"
            color="bg-emerald-500/20"
            trend={8}
          />
          <StatCard
            label="Total Expenses"
            value={summary?.totalExpense}
            icon="📉"
            color="bg-rose-500/20"
            trend={-5}
          />
        </section>

        {/* Budget Section */}
        <section className="mb-8">
          {budget ? (
            <BudgetCard
              budget={budget}
              onEdit={() => setIsBudgetModalOpen(true)}
              onDelete={handleBudgetDelete}
            />
          ) : (
            <div className="rounded-2xl bg-linear-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30 p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">💡 Set a Monthly Budget</h2>
                  <p className="text-gray-300">Take control of your spending by setting a monthly limit. Get alerts when you&apos;re approaching or exceeding your budget.</p>
                </div>
                <button
                  onClick={() => setIsBudgetModalOpen(true)}
                  className="whitespace-nowrap px-6 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-semibold transition-all hover:shadow-lg hover:shadow-indigo-500/20 ml-4"
                >
                  Set Budget
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Charts Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Spending Chart */}
          <div className="rounded-2xl bg-gray-900 border border-white/10 p-6 hover:border-white/20 transition-all">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-white">Monthly Spending Trend</h2>
              <p className="text-sm text-gray-500 mt-1">Income vs Expenses over the past 12 months</p>
            </div>
            {loading ? (
              <div className="flex items-center justify-center h-80">
                <div className="text-center">
                  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">Loading chart...</p>
                </div>
              </div>
            ) : monthlyData.length === 0 ? (
              <div className="flex items-center justify-center h-80 text-gray-500">
                <p>Add transactions to see spending trends</p>
              </div>
            ) : (
              <MonthlyBarChart data={monthlyData} />
            )}
          </div>

          {/* Expense Category Chart */}
          <div className="rounded-2xl bg-gray-900 border border-white/10 p-6 hover:border-white/20 transition-all">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-white">Expenses by Category</h2>
              <p className="text-sm text-gray-500 mt-1">Breaking down your spending</p>
            </div>
            {loading ? (
              <div className="flex items-center justify-center h-80">
                <div className="text-center">
                  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">Loading chart...</p>
                </div>
              </div>
            ) : expensesByCategory.length === 0 ? (
              <div className="flex items-center justify-center h-80 text-gray-500">
                <p>Add expenses to see category breakdown</p>
              </div>
            ) : (
              <CategoryPieChart data={expensesByCategory} />
            )}
          </div>
        </section>

        {/* Category Breakdown and Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Category Breakdown - Takes 2 columns on big screens */}
          <div className="lg:col-span-2">
            <CategoryBreakdown
              categories={expensesByCategory}
              total={summary?.totalExpense}
            />
          </div>

          {/* Quick Stats */}
          <div className="rounded-2xl bg-gray-900 border border-white/10 p-6 hover:border-white/20 transition-all">
            <h2 className="text-lg font-semibold text-white mb-6">Quick Stats</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <span className="text-sm text-gray-400">Avg. Daily Spend</span>
                <span className="text-lg font-bold text-white">₹{formatCurrency((summary?.totalExpense || 0) / 30)}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <span className="text-sm text-gray-400">Transactions</span>
                <span className="text-lg font-bold text-white">{transactions.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <span className="text-sm text-gray-400">Save Rate</span>
                <span className="text-lg font-bold text-emerald-400">
                  {summary?.totalIncome ? Math.round(((summary?.totalIncome - summary?.totalExpense) / summary?.totalIncome) * 100) : 0}%
                </span>
              </div>
              <Link
                to="/transactions"
                className="w-full mt-4 px-4 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-semibold transition-all hover:shadow-lg hover:shadow-indigo-500/20 text-center"
              >
                View all transactions
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <section className="rounded-2xl bg-gray-900 border border-white/10 p-6 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
              <p className="text-sm text-gray-500 mt-1">Your latest financial activities</p>
            </div>
            <Link
              to="/transactions"
              className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium text-sm"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="space-y-3">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-gray-500 text-sm">Loading transactions...</p>
              </div>
            </div>
          ) : recent.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🧾</div>
              <p className="text-gray-400 mb-2">No transactions yet</p>
              <p className="text-gray-500 text-sm mb-4">Start by adding your first transaction to track your finances</p>
              <Link
                to="/transactions"
                className="inline-block px-6 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors"
              >
                Add transaction
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {recent.map((transaction) => (
                <TransactionItem key={transaction._id} transaction={transaction} />
              ))}
            </div>
          )}
        </section>

        {/* AI Insights */}
        <section className="mt-8">
          <AIInsightsCard />
        </section>
      </main>

      {/* Budget Modal */}
      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSubmit={handleBudgetSubmit}
        initialBudget={budget}
        isLoading={budgetLoading}
      />

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        transactions={transactions}
        summary={summary}
        budget={budget}
        userName={user?.name || 'User'}
      />
    </div>
  );
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
};

export default DashboardPage;
