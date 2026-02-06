"use client";

import { Expense } from "@/types/expense";
import {
  formatCurrency,
  getSpendingByCategory,
  getDailySpending,
  getMonthlyTrend,
  CATEGORY_COLORS,
} from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { format, parseISO } from "date-fns";
import { useTheme } from "./ThemeProvider";

interface Props {
  expenses: Expense[];
}

export default function Charts({ expenses }: Props) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const categoryData = getSpendingByCategory(expenses);
  const dailyData = getDailySpending(expenses, 30);
  const monthlyData = getMonthlyTrend(expenses);
  const totalSpending = categoryData.reduce((s, c) => s + c.amount, 0);

  const gridStroke = isDark ? "#374151" : "#f0f0f0";
  const tickColor = isDark ? "#9ca3af" : undefined;
  const tooltipBg = isDark ? "#1f2937" : "#ffffff";
  const tooltipBorder = isDark ? "#374151" : "#e5e7eb";
  const tooltipLabelColor = isDark ? "#f3f4f6" : "#111827";

  if (expenses.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500 dark:text-gray-400">
        <p className="font-medium text-lg">No data to display</p>
        <p className="text-sm mt-1">Add some expenses to see your analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Daily Spending Trend */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Daily Spending (Last 30 Days)
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: tickColor }}
                tickFormatter={(d) => format(parseISO(d), "MMM d")}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: tickColor }}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(value: any) => [formatCurrency(Number(value)), "Spent"]}
                labelFormatter={(d) => format(parseISO(String(d)), "MMM d, yyyy")}
                contentStyle={{
                  borderRadius: "8px",
                  border: `1px solid ${tooltipBorder}`,
                  backgroundColor: tooltipBg,
                  color: tooltipLabelColor,
                }}
                labelStyle={{ color: tooltipLabelColor }}
              />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Spending by Category
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={50}
                  paddingAngle={2}
                >
                  {categoryData.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={CATEGORY_COLORS[entry.category]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) => formatCurrency(Number(value))}
                  contentStyle={{
                    borderRadius: "8px",
                    border: `1px solid ${tooltipBorder}`,
                    backgroundColor: tooltipBg,
                    color: tooltipLabelColor,
                  }}
                  labelStyle={{ color: tooltipLabelColor }}
                />
                <Legend
                  wrapperStyle={{ color: isDark ? "#d1d5db" : undefined }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {categoryData.map((cat) => (
              <div key={cat.category} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[cat.category] }}
                  />
                  <span className="text-gray-700 dark:text-gray-300">{cat.category}</span>
                  <span className="text-gray-400 dark:text-gray-500">({cat.count})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    {totalSpending > 0
                      ? ((cat.amount / totalSpending) * 100).toFixed(1)
                      : 0}
                    %
                  </span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {formatCurrency(cat.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Monthly Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: tickColor }}
                  tickFormatter={(m) => {
                    const [y, mo] = m.split("-");
                    return format(new Date(parseInt(y), parseInt(mo) - 1), "MMM yy");
                  }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: tickColor }}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(value: any) => [formatCurrency(Number(value)), "Spent"]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: `1px solid ${tooltipBorder}`,
                    backgroundColor: tooltipBg,
                    color: tooltipLabelColor,
                  }}
                  labelStyle={{ color: tooltipLabelColor }}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ fill: "#6366f1", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
