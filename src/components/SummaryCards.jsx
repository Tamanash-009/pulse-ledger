import { ArrowDownCircle, ArrowUpCircle, Landmark, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import { formatCurrency } from "../utils/formatters";

const CARD_ACCENTS = {
  balance: "from-slate-900 to-slate-700 dark:from-slate-100 dark:to-white",
  income: "from-income/90 to-brand-500",
  expense: "from-expense/90 to-orange-500",
  budget: "from-amber-500 to-orange-500",
};

function SummaryCards({ totals, budgetStatus }) {
  const cards = [
    {
      key: "balance",
      label: "Total Balance",
      value: formatCurrency(totals.balance),
      icon: Landmark,
      hint: "Income minus expenses",
    },
    {
      key: "income",
      label: "Total Income",
      value: formatCurrency(totals.income),
      icon: ArrowUpCircle,
      hint: "All recorded inflows",
    },
    {
      key: "expense",
      label: "Total Expenses",
      value: formatCurrency(totals.expenses),
      icon: ArrowDownCircle,
      hint: "All recorded outflows",
    },
    {
      key: "budget",
      label: "Budget Status",
      value: budgetStatus.limit
        ? budgetStatus.exceeded
          ? `${formatCurrency(Math.abs(budgetStatus.remaining))} over`
          : `${formatCurrency(budgetStatus.remaining)} left`
        : "Set budget",
      icon: ShieldAlert,
      hint: budgetStatus.limit ? "Current month progress" : "No monthly cap yet",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.article
            key={card.key}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * index, duration: 0.35 }}
            className="overflow-hidden rounded-[26px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">
                  {card.label}
                </div>
                <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {card.value}
                </div>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{card.hint}</p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${CARD_ACCENTS[card.key]}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </motion.article>
        );
      })}
    </section>
  );
}

export default SummaryCards;
