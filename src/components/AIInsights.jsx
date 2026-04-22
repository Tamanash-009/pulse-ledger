import { BrainCircuit, ShieldAlert, Sparkles, TrendingUp } from "lucide-react";

const TONE_STYLES = {
  positive: "border-income/20 bg-income/10 text-income",
  warning: "border-expense/20 bg-expense/10 text-expense",
  neutral: "border-brand-500/20 bg-brand-500/10 text-brand-700 dark:text-brand-100",
};

const ICONS = [BrainCircuit, Sparkles, TrendingUp, ShieldAlert];

function AIInsights({ insights }) {
  return (
    <section className="rounded-[28px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-4">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <BrainCircuit className="h-4 w-4 text-brand-500" />
          AI spending insights
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pattern-driven summaries of your latest spending behavior.
        </p>
      </div>

      {insights.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300/80 px-4 py-10 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
          Add more activity to unlock personalized insights.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {insights.map((insight, index) => {
            const Icon = ICONS[index % ICONS.length];
            return (
              <article
                key={insight.title}
                className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60"
              >
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                    TONE_STYLES[insight.tone] || TONE_STYLES.neutral
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {insight.title}
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {insight.description}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AIInsights;
