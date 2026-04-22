import { useCallback } from "react";
import {
  AlertCircle,
  CalendarRange,
  CircleDollarSign,
  Mic,
  RotateCw,
  Save,
  Square,
} from "lucide-react";
import { motion } from "framer-motion";
import { useVoiceInput } from "../hooks/useVoiceInput";
import {
  EXPENSE_CATEGORIES,
  RECURRING_FREQUENCIES,
  TRANSACTION_TYPES,
} from "../utils/constants";
import { parseVoiceTransaction } from "../utils/voice";

const INCOME_CATEGORIES = ["Salary", "Freelance", "Other"];

function TransactionForm({
  formData,
  setFormData,
  errors,
  onSubmit,
  onCancelEdit,
  isEditing,
  editingTransaction,
}) {
  const categories = formData.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleVoiceResult = useCallback(
    (transcript) => {
      const parsedTransaction = parseVoiceTransaction(transcript);

      setFormData((currentData) => ({
        ...currentData,
        title: parsedTransaction.title || currentData.title,
        amount: parsedTransaction.amount || currentData.amount,
        category: parsedTransaction.category || currentData.category,
        date: parsedTransaction.date || currentData.date,
        note: parsedTransaction.note || currentData.note,
        type: parsedTransaction.type || currentData.type,
        isRecurring:
          parsedTransaction.type === "income" ? false : currentData.isRecurring,
      }));
    },
    [setFormData],
  );

  const voiceInput = useVoiceInput({
    onResult: handleVoiceResult,
  });

  const updateField = (field, value) => {
    setFormData((currentData) => ({
      ...currentData,
      [field]: value,
      ...(field === "type"
        ? {
            category: value === "income" ? "Salary" : "Food",
            isRecurring: value === "expense" ? currentData.isRecurring : false,
          }
        : {}),
    }));
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.08 }}
      className="rounded-[28px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <CircleDollarSign className="h-4 w-4 text-brand-500" />
            {isEditing ? "Update transaction" : "Add transaction"}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Capture income and expenses in seconds with built-in validation.
          </p>
        </div>

        <button
          type="button"
          onClick={voiceInput.isListening ? voiceInput.stopListening : voiceInput.startListening}
          disabled={!voiceInput.isSupported}
          className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
            voiceInput.isSupported
              ? voiceInput.isListening
                ? "border-expense/30 bg-expense/10 text-expense"
                : "border-brand-500/20 bg-brand-500/10 text-brand-700 dark:text-brand-100"
              : "cursor-not-allowed border-slate-200/70 bg-slate-100 text-slate-400 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-500"
          }`}
        >
          {voiceInput.isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {voiceInput.isListening ? "Stop" : "Voice add"}
        </button>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-200/70 bg-slate-50/80 px-4 py-3 text-sm text-slate-500 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-300">
        {voiceInput.isSupported
          ? voiceInput.isListening
            ? "Listening now. Try saying: spent 450 on petrol"
            : "Voice shortcut: say something like 'spent 450 on petrol' or 'income 25000 salary'."
          : "Voice input is available in supported Chromium browsers with microphone access."}
      </div>

      {voiceInput.transcript ? (
        <div className="mb-4 rounded-2xl border border-brand-500/20 bg-brand-500/10 px-4 py-3 text-sm text-brand-900 dark:text-brand-100">
          <div className="text-xs uppercase tracking-[0.2em] opacity-70">Captured speech</div>
          <div className="mt-1">{voiceInput.transcript}</div>
        </div>
      ) : null}

      {voiceInput.error ? (
        <div className="mb-4 rounded-2xl border border-expense/20 bg-expense/10 px-4 py-3 text-sm text-expense">
          {voiceInput.error}
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-2">
          {TRANSACTION_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => updateField("type", type.value)}
              className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                formData.type === type.value
                  ? type.value === "income"
                    ? "border-income/30 bg-income/10 text-income"
                    : "border-expense/30 bg-expense/10 text-expense"
                  : "border-slate-200/80 bg-slate-50 text-slate-600 hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-300"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="field-shell">
            <span className="field-label">Title</span>
            <input
              value={formData.title}
              onChange={(event) => updateField("title", event.target.value)}
              className="field-input"
              placeholder="Petrol, Groceries, Salary..."
            />
            {errors.title ? <span className="field-error">{errors.title}</span> : null}
          </label>

          <label className="field-shell">
            <span className="field-label">Amount</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.amount}
              onChange={(event) => updateField("amount", event.target.value)}
              className="field-input"
              placeholder="0"
            />
            {errors.amount ? <span className="field-error">{errors.amount}</span> : null}
          </label>

          <label className="field-shell">
            <span className="field-label">Category</span>
            <select
              value={formData.category}
              onChange={(event) => updateField("category", event.target.value)}
              className="field-input"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category ? <span className="field-error">{errors.category}</span> : null}
          </label>

          <label className="field-shell">
            <span className="field-label">Date</span>
            <input
              type="date"
              value={formData.date}
              onChange={(event) => updateField("date", event.target.value)}
              className="field-input"
            />
            {errors.date ? <span className="field-error">{errors.date}</span> : null}
          </label>
        </div>

        <label className="field-shell">
          <span className="field-label">Note</span>
          <textarea
            rows="3"
            value={formData.note}
            onChange={(event) => updateField("note", event.target.value)}
            className="field-input resize-none"
            placeholder="Optional details, merchant name, or reminder..."
          />
        </label>

        {!isEditing && formData.type === "expense" ? (
          <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-white">
                  <RotateCw className="h-4 w-4 text-brand-500" />
                  Recurring expense
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Turn rent, subscriptions, or utility bills into auto-scheduled entries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateField("isRecurring", !formData.isRecurring)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                  formData.isRecurring
                    ? "bg-brand-500 text-white"
                    : "bg-white text-slate-600 shadow-sm dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {formData.isRecurring ? "Enabled" : "Off"}
              </button>
            </div>

            {formData.isRecurring ? (
              <label className="field-shell mt-4">
                <span className="field-label">Repeat</span>
                <select
                  value={formData.recurrence}
                  onChange={(event) => updateField("recurrence", event.target.value)}
                  className="field-input"
                >
                  {RECURRING_FREQUENCIES.map((frequency) => (
                    <option key={frequency.value} value={frequency.value}>
                      {frequency.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        ) : null}

        {isEditing && editingTransaction?.recurringRuleId ? (
          <div className="flex items-start gap-2 rounded-2xl border border-amber-400/30 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            Editing a recurring entry saves this occurrence as a custom one-off record.
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            {isEditing ? <Save className="h-4 w-4" /> : <CalendarRange className="h-4 w-4" />}
            {isEditing ? "Save changes" : "Add transaction"}
          </button>

          {isEditing ? (
            <button
              type="button"
              onClick={onCancelEdit}
              className="rounded-2xl border border-slate-200/70 px-5 py-3 text-sm font-medium text-slate-600 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:text-slate-300"
            >
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>
    </motion.section>
  );
}

export default TransactionForm;
