import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Repeat, Trash2 } from "lucide-react";
import { formatCurrency, formatShortDate } from "../utils/formatters";

function TransactionList({ transactions, onEdit, onDelete }) {
  return (
    <section className="rounded-[28px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent transactions</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Latest first, with quick edit and delete actions.
          </p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300/80 px-4 py-10 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
          No transactions match these filters yet.
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {transactions.map((transaction) => (
              <motion.article
                key={transaction.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                      {transaction.title}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        transaction.type === "income"
                          ? "bg-income/10 text-income"
                          : "bg-expense/10 text-expense"
                      }`}
                    >
                      {transaction.type === "income" ? "Income" : "Expense"}
                    </span>
                    {transaction.recurringRuleId ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/10 px-2.5 py-1 text-xs font-medium text-brand-700 dark:text-brand-100">
                        <Repeat className="h-3 w-3" />
                        Recurring
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <span>{transaction.category}</span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span>{formatShortDate(transaction.date)}</span>
                    {transaction.note ? (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="max-w-xl truncate">{transaction.note}</span>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div
                    className={`text-right text-lg font-semibold ${
                      transaction.type === "income" ? "text-income" : "text-expense"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(transaction)}
                      className="rounded-xl border border-slate-200/70 p-2 text-slate-600 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:text-slate-300"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(transaction)}
                      className="rounded-xl border border-slate-200/70 p-2 text-slate-600 transition hover:border-expense/30 hover:text-expense dark:border-white/10 dark:text-slate-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}

export default TransactionList;
