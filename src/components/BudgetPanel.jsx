import { AlertTriangle, WalletCards } from "lucide-react";
import { formatCurrency } from "../utils/formatters";

function BudgetPanel({ monthlyBudget, setMonthlyBudget, currentMonthExpenseTotal }) {
  const limit = Number(monthlyBudget || 0);
  const progress = limit > 0 ? Math.min((currentMonthExpenseTotal / limit) * 100, 100) : 0;
  const remaining = limit - currentMonthExpenseTotal;
  const exceeded = limit > 0 && remaining < 0;

  return (
    <section className="rounded-[28px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <WalletCards className="h-4 w-4 text-brand-500" />
            Monthly budget monitor
          </div>
          <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Set a spending limit and get a visual alert when this month goes over target.
          </p>
        </div>

        <label className="field-shell max-w-xs">
          <span className="field-label">Budget limit</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={monthlyBudget}
            onChange={(event) => setMonthlyBudget(event.target.value)}
            className="field-input"
            placeholder="25000"
          />
        </label>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">
              This month
            </div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatCurrency(currentMonthExpenseTotal)}
            </div>
          </div>

          <div className="text-sm text-slate-500 dark:text-slate-400">
            {limit > 0 ? (
              exceeded ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-expense/10 px-3 py-2 font-medium text-expense">
                  <AlertTriangle className="h-4 w-4" />
                  Budget exceeded by {formatCurrency(Math.abs(remaining))}
                </span>
              ) : (
                <span>{formatCurrency(remaining)} left before you hit the monthly cap.</span>
              )
            ) : (
              <span>Add a limit to track budget alerts.</span>
            )}
          </div>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className={`h-full rounded-full transition-all ${
              exceeded ? "bg-expense" : "bg-brand-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}

export default BudgetPanel;
