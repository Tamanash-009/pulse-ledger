import { Suspense, lazy, useState } from "react";
import AIInsights from "../components/AIInsights";
import BudgetPanel from "../components/BudgetPanel";
import Filters from "../components/Filters";
import Header from "../components/Header";
import PwaStatus from "../components/PwaStatus";
import RecurringOverview from "../components/RecurringOverview";
import SummaryCards from "../components/SummaryCards";
import TransactionForm from "../components/TransactionForm";
import TransactionList from "../components/TransactionList";
import { useInstallPrompt } from "../hooks/useInstallPrompt";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { usePwaRegistration } from "../hooks/usePwaRegistration";
import { useTheme } from "../hooks/useTheme";
import { useTrackerData } from "../hooks/useTrackerData";
import { exportTransactionsToCsv } from "../utils/csv";
import { getTodayInputValue } from "../utils/formatters";
import { buildSpendingInsights } from "../utils/insights";
import {
  buildFilteredInsights,
  calculateTotals,
  getCurrentMonthExpenseTotal,
  getEmptyTransactionForm,
  getFilterDefaults,
  getUpcomingRecurring,
  sortTransactionsByDate,
  validateTransaction,
} from "../utils/transactions";

const Charts = lazy(() => import("../components/Charts"));

function Dashboard({ user, authEnabled, onSignOut }) {
  const today = getTodayInputValue();
  const [filters, setFilters] = useState(getFilterDefaults());
  const [formData, setFormData] = useState(getEmptyTransactionForm(today));
  const [errors, setErrors] = useState({});
  const [editingTransaction, setEditingTransaction] = useState(null);
  const { theme, toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();
  const { canInstall, promptInstall } = useInstallPrompt();
  const pwaState = usePwaRegistration();
  const {
    transactions,
    recurringRules,
    monthlyBudget,
    syncMeta,
    saveTransaction,
    deleteTransaction,
    toggleRecurringRule,
    deleteRecurringRule,
    setMonthlyBudget,
  } = useTrackerData({
    user,
    cloudEnabled: authEnabled,
    online: isOnline,
  });

  const orderedTransactions = sortTransactionsByDate(transactions);
  const filteredInsights = buildFilteredInsights(orderedTransactions, filters);
  const overallTotals = calculateTotals(orderedTransactions);
  const currentMonthExpenseTotal = getCurrentMonthExpenseTotal(orderedTransactions);
  const recurringOverview = getUpcomingRecurring(recurringRules);
  const budgetStatus = {
    limit: Number(monthlyBudget || 0),
    remaining: Number(monthlyBudget || 0) - currentMonthExpenseTotal,
    exceeded: Number(monthlyBudget || 0) > 0 && currentMonthExpenseTotal > Number(monthlyBudget || 0),
  };
  const insights = buildSpendingInsights({
    transactions: orderedTransactions,
    monthlyBudget,
    currentMonthExpenseTotal,
  });

  const resetForm = () => {
    setFormData(getEmptyTransactionForm(getTodayInputValue()));
    setErrors({});
    setEditingTransaction(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateTransaction(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    saveTransaction(formData, editingTransaction);
    resetForm();
  };

  const handleDeleteTransaction = (transaction) => {
    const confirmed = window.confirm(`Delete "${transaction.title}"?`);
    if (!confirmed) {
      return;
    }

    deleteTransaction(transaction);
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setErrors({});
    setFormData({
      id: transaction.id,
      title: transaction.title,
      amount: String(transaction.amount),
      category: transaction.category,
      date: transaction.date,
      note: transaction.note || "",
      type: transaction.type,
      isRecurring: false,
      recurrence: "monthly",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteRule = (ruleId) => {
    const confirmed = window.confirm("Delete this recurring expense rule?");
    if (!confirmed) {
      return;
    }

    deleteRecurringRule(ruleId);
  };

  const handleExport = () => {
    exportTransactionsToCsv(filteredInsights.filteredTransactions);
  };

  return (
    <main className="min-h-screen bg-mesh-light px-4 py-6 text-slate-900 transition-colors dark:bg-mesh-dark dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          onExport={handleExport}
          transactionCount={transactions.length}
          user={user}
          onSignOut={onSignOut}
          canInstall={canInstall}
          onInstall={promptInstall}
          syncMeta={syncMeta}
          authEnabled={authEnabled}
          onRefreshApp={pwaState.refreshApp}
          hasUpdate={pwaState.needRefresh}
        />

        {!authEnabled ? (
          <section className="rounded-[26px] border border-brand-500/20 bg-brand-500/10 px-5 py-4 text-sm text-brand-900 dark:text-brand-100">
            Cloud auth and multi-device sync are ready to enable. Add your Supabase keys to
            `.env`, create the tables from `supabase/schema.sql`, and the dashboard will switch
            from local mode to JWT-backed sync automatically.
          </section>
        ) : null}

        {syncMeta.error || syncMeta.pendingCount > 0 ? (
          <section role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-slate-950 px-6 py-5 text-white shadow-lg">
            <div>
              <p className="font-semibold text-emerald-200">{syncMeta.pendingCount ? syncMeta.pendingCount + " pending changes" : "Sync interrupted"}</p>
              <p className="mt-1 text-sm text-slate-200">{!syncMeta.online ? "Offline · Keep this device available. Sync resumes on reconnect." : syncMeta.error ? "Check your connection and retry." : "Updating your ledger…"}</p>
            </div>
            {syncMeta.online && syncMeta.status !== "syncing" && <button type="button" onClick={syncMeta.retry} className="rounded-full bg-emerald-200 px-5 py-3 font-semibold text-slate-950">Retry sync</button>}
          </section>
        ) : null}

        <SummaryCards totals={overallTotals} budgetStatus={budgetStatus} />

        <div className="grid gap-5 xl:grid-cols-[1.06fr_1.44fr]">
          <div className="space-y-5">
            <TransactionForm
              formData={formData}
              setFormData={setFormData}
              errors={errors}
              onSubmit={handleSubmit}
              onCancelEdit={resetForm}
              isEditing={Boolean(editingTransaction)}
              editingTransaction={editingTransaction}
            />

            <BudgetPanel
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
              currentMonthExpenseTotal={currentMonthExpenseTotal}
            />
          </div>

          <div className="space-y-5">
            <Filters
              filters={filters}
              setFilters={setFilters}
              onReset={() => setFilters(getFilterDefaults())}
              resultCount={filteredInsights.filteredTransactions.length}
            />

            <Suspense
              fallback={
                <section className="rounded-[28px] border border-white/40 bg-white/80 p-6 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
                  <div className="h-[260px] animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
                </section>
              }
            >
              <Charts
                categoryData={filteredInsights.categorySummary}
                monthlyData={filteredInsights.monthlySummary}
              />
            </Suspense>
          </div>
        </div>

        <AIInsights insights={insights} />

        <div className="grid gap-5 xl:grid-cols-[1.44fr_1.06fr]">
          <TransactionList
            transactions={filteredInsights.filteredTransactions}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
          />

          <RecurringOverview
            recurringRules={recurringOverview}
            onToggleRule={toggleRecurringRule}
            onDeleteRule={handleDeleteRule}
          />
        </div>
      </div>

      <PwaStatus
        offlineReady={pwaState.offlineReady}
        needRefresh={pwaState.needRefresh}
        onDismissOfflineReady={pwaState.dismissOfflineReady}
        onRefresh={pwaState.refreshApp}
        onDismissUpdate={pwaState.dismissUpdate}
      />
    </main>
  );
}

export default Dashboard;
