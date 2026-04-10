import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

// Custom tooltip for pie chart
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value, percent } = payload[0];
    return (
      <div className="bg-gray-800 border border-white/20 rounded-lg p-3 shadow-lg">
        <p className="text-sm text-gray-200 font-medium">{name}</p>
        <p className="text-sm text-indigo-400 font-semibold">₹{value.toLocaleString('en-IN')}</p>
        <p className="text-xs text-gray-400">{(percent * 100).toFixed(1)}%</p>
      </div>
    );
  }
  return null;
};

// Custom label for pie chart
const CustomLabel = (entry) => {
  const percent = (entry.percent * 100).toFixed(0);
  return `${percent}%`;
};

const CategoryPieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-gray-500">
        No category data available
      </div>
    );
  }

  // Color palette for categories
  const colors = [
    '#4f46e5', // indigo
    '#10b981', // emerald
    '#f43f5e', // rose
    '#f59e0b', // amber
    '#06b6d4', // cyan
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#6366f1', // indigo variants
  ];

  // Map data to Recharts format with colors
  const chartData = data.map((item, index) => ({
    ...item,
    name: item._id || 'Other',
    value: item.total,
    fill: colors[index % colors.length],
  }));

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={CustomLabel}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            animationDuration={600}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry) => (
              <span className="text-sm text-gray-400">
                {entry.payload.name}: ₹{entry.payload.value.toLocaleString('en-IN')}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryPieChart;
