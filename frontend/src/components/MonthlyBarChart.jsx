import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

// Custom tooltip for bar chart
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-gray-800 border border-white/20 rounded-lg p-3 shadow-lg">
        <p className="text-sm text-gray-200 font-medium">{label}</p>
        <p className="text-sm text-emerald-400 font-semibold">Income: ₹{data.payload.income.toLocaleString('en-IN')}</p>
        {data.payload.expenses > 0 && (
          <p className="text-sm text-rose-400 font-semibold">Expenses: ₹{data.payload.expenses.toLocaleString('en-IN')}</p>
        )}
        <p className="text-sm text-indigo-400 font-semibold">Net: ₹{data.payload.net.toLocaleString('en-IN')}</p>
      </div>
    );
  }
  return null;
};

const MonthlyBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-gray-500">
        No monthly data available
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis
            dataKey="month"
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
            tick={{ fill: '#9ca3af' }}
          />
          <YAxis
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
            tick={{ fill: '#9ca3af' }}
            tickFormatter={(value) => `₹${value / 1000}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: '20px' }}
            formatter={(value) => (
              <span className="text-sm text-gray-400">
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </span>
            )}
          />
          <Bar
            dataKey="income"
            fill="#10b981"
            radius={[8, 8, 0, 0]}
            animationDuration={600}
          />
          <Bar
            dataKey="expenses"
            fill="#f43f5e"
            radius={[8, 8, 0, 0]}
            animationDuration={600}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

/**
 * Process transactions data to generate monthly spending data
 * @param {Array} transactions - Array of transaction objects
 * @returns {Array} - Array of monthly data with income and expenses
 */
export const getMonthlyData = (transactions) => {
  if (!transactions || transactions.length === 0) return [];

  // Group transactions by month
  const monthlyMap = new Map();

  transactions.forEach((transaction) => {
    const date = new Date(transaction.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthLabel = date.toLocaleDateString('en-IN', { year: '2-digit', month: 'short' });

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, {
        monthKey,
        month: monthLabel,
        income: 0,
        expenses: 0,
        net: 0,
      });
    }

    const monthData = monthlyMap.get(monthKey);
    const amount = Number(transaction.amount) || 0;

    if (transaction.type === 'income') {
      monthData.income += amount;
    } else {
      monthData.expenses += amount;
    }
    monthData.net = monthData.income - monthData.expenses;
  });

  // Convert to array, sort by date, and return last 12 months
  const result = Array.from(monthlyMap.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .slice(-12);

  return result;
};

export default MonthlyBarChart;
