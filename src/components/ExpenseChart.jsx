import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const chartColors = ["#14b8a6", "#22c55e", "#f59e0b", "#38bdf8", "#f97316", "#a855f7"];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function buildChartData(expenses) {
  const totalsByCategory = expenses.reduce((result, expense) => {
    const category = expense.category || "Uncategorized";
    result[category] = (result[category] || 0) + Number(expense.amount || 0);
    return result;
  }, {});

  return Object.entries(totalsByCategory).map(([name, value], index) => ({
    name,
    value,
    color: chartColors[index % chartColors.length],
  }));
}

function ExpenseChart({ expenses }) {
  const chartData = buildChartData(expenses);

  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8 lg:col-span-2">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Insights</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">Spending Insights</h2>
        </div>
        <p className="text-sm text-slate-400">A simple split of this month's spending.</p>
      </div>

      {chartData.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/40 px-4 py-12 text-center text-sm text-slate-400">
          No data available
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] max-w-full">
          <div className="h-72 rounded-3xl border border-white/10 bg-slate-950/40 p-3 sm:h-80 sm:p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius="40%"
                  outerRadius="70%"
                  minAngle={10}
                  dataKey="value"
                  nameKey="name"
                  paddingAngle={3}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: "#020617",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "18px",
                    color: "#e2e8f0",
                  }}
                  itemStyle={{ color: "#e2e8f0" }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {chartData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-3xl border border-white/10 bg-slate-950/55 px-4 py-4"
              >
                <div className="flex items-center gap-3">
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm font-medium text-slate-200">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-white">{formatCurrency(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default ExpenseChart;
