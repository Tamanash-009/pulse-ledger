import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "../utils/formatters";

const PIE_COLORS = ["#0f9d6c", "#f58a24", "#ef4444", "#0891b2", "#6366f1", "#14b8a6", "#f97316"];

function EmptyChartState({ message }) {
  return (
    <div className="flex h-[260px] items-center justify-center rounded-2xl border border-dashed border-slate-300/80 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
      {message}
    </div>
  );
}

function Charts({ categoryData, monthlyData }) {
  return (
    <section className="grid gap-4 xl:grid-cols-5">
      <article className="rounded-[28px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70 xl:col-span-2">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Category spending</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Expense distribution by category for the current filtered view.
          </p>
        </div>

        {categoryData.length === 0 ? (
          <EmptyChartState message="Add expense data to unlock category insights." />
        ) : (
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={98}
                  paddingAngle={3}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {categoryData.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {categoryData.map((entry, index) => (
              <div
                key={entry.name}
                className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                />
                {entry.name}
              </div>
            ))}
          </div>
        ) : null}
      </article>

      <article className="rounded-[28px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70 xl:col-span-3">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Monthly expense trend</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Bar view of expenses grouped by month.
          </p>
        </div>

        {monthlyData.length === 0 ? (
          <EmptyChartState message="Your monthly expense chart will appear once expenses are added." />
        ) : (
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.14} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(value) => `₹${value / 1000}k`} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="total" radius={[12, 12, 4, 4]} fill="#0f9d6c" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>
    </section>
  );
}

export default Charts;
