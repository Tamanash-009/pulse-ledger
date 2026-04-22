import { PauseCircle, PlayCircle, Repeat, Trash2 } from "lucide-react";
import { formatCurrency, getRelativeDateLabel } from "../utils/formatters";

function RecurringOverview({ recurringRules, onToggleRule, onDeleteRule }) {
  return (
    <section className="rounded-[28px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-4">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <Repeat className="h-4 w-4 text-brand-500" />
          Recurring expenses
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pause or remove repeating bills without touching your historical entries.
        </p>
      </div>

      {recurringRules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300/80 px-4 py-10 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
          No recurring expenses yet. Enable the recurring toggle in the form to add one.
        </div>
      ) : (
        <div className="space-y-3">
          {recurringRules.map((rule) => (
            <article
              key={rule.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {rule.title}
                  </h3>
                  <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-xs font-medium text-brand-700 dark:text-brand-100">
                    {rule.frequency}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      rule.active
                        ? "bg-income/10 text-income"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {rule.active ? "Active" : "Paused"}
                  </span>
                </div>
                <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {formatCurrency(rule.amount)} • {rule.category} • Next due{" "}
                  {getRelativeDateLabel(rule.nextDate)}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleRule(rule.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/70 px-3 py-2 text-sm text-slate-600 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:text-slate-300"
                >
                  {rule.active ? <PauseCircle className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                  {rule.active ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRule(rule.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/70 px-3 py-2 text-sm text-slate-600 transition hover:border-expense/30 hover:text-expense dark:border-white/10 dark:text-slate-300"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecurringOverview;
