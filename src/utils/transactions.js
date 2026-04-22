import { FILTER_DEFAULTS } from "./constants";
import { formatMonthLabel, toLocalDateKey, toStartOfDay } from "./formatters";

export function createTransactionId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `txn-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createRuleId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `rule-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createOperationId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `op-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createRecurringOccurrenceId(ruleId, occurrenceKey) {
  return `occurrence-${ruleId}-${occurrenceKey}`;
}

export function createEmptyTrackerStore() {
  return {
    transactions: [],
    recurringRules: [],
    monthlyBudget: "",
    lastSyncedAt: null,
  };
}

export function sanitizeTrackerStore(store) {
  const safeStore = store || {};
  return {
    transactions: Array.isArray(safeStore.transactions) ? safeStore.transactions : [],
    recurringRules: Array.isArray(safeStore.recurringRules) ? safeStore.recurringRules : [],
    monthlyBudget:
      safeStore.monthlyBudget === undefined || safeStore.monthlyBudget === null
        ? ""
        : String(safeStore.monthlyBudget),
    lastSyncedAt: safeStore.lastSyncedAt || null,
  };
}

export function validateTransaction(formData) {
  const errors = {};

  if (!formData.title.trim()) {
    errors.title = "Please add a title.";
  }

  if (!formData.amount || Number(formData.amount) <= 0) {
    errors.amount = "Amount must be greater than zero.";
  }

  if (!formData.category) {
    errors.category = "Choose a category.";
  }

  if (!formData.date) {
    errors.date = "Choose a date.";
  }

  return errors;
}

export function getEmptyTransactionForm(today) {
  return {
    id: "",
    title: "",
    amount: "",
    category: "Food",
    date: today,
    note: "",
    type: "expense",
    isRecurring: false,
    recurrence: "monthly",
  };
}

export function normalizeTransaction(formData, overrides = {}) {
  return {
    id: overrides.id || formData.id || createTransactionId(),
    title: formData.title.trim(),
    amount: Number(formData.amount),
    category: formData.category,
    date: formData.date,
    note: (formData.note || "").trim(),
    type: formData.type,
    createdAt: overrides.createdAt || new Date().toISOString(),
    recurringRuleId: overrides.recurringRuleId || null,
    occurrenceKey: overrides.occurrenceKey || null,
    isGenerated: overrides.isGenerated || false,
  };
}

export function normalizeRecurringRule(formData, overrides = {}) {
  return {
    id: overrides.id || createRuleId(),
    title: formData.title.trim(),
    amount: Number(formData.amount),
    category: formData.category,
    note: (formData.note || "").trim(),
    startDate: formData.date,
    frequency: formData.recurrence,
    active: overrides.active ?? true,
    excludedOccurrences: overrides.excludedOccurrences || [],
    createdAt: overrides.createdAt || new Date().toISOString(),
  };
}

function addFrequency(date, frequency) {
  const nextDate = new Date(date);

  if (frequency === "weekly") {
    nextDate.setDate(nextDate.getDate() + 7);
  } else {
    nextDate.setMonth(nextDate.getMonth() + 1);
  }

  return nextDate;
}

export function getMissingRecurringTransactions(recurringRules, existingTransactions) {
  const today = toStartOfDay(new Date());
  const seenKeys = new Set(
    existingTransactions
      .filter((transaction) => transaction.recurringRuleId && transaction.occurrenceKey)
      .map((transaction) => `${transaction.recurringRuleId}-${transaction.occurrenceKey}`),
  );

  const generatedTransactions = [];

  recurringRules.forEach((rule) => {
    if (!rule.active) {
      return;
    }

    const excludedOccurrences = rule.excludedOccurrences || [];
    let currentDate = toStartOfDay(rule.startDate);

    while (currentDate <= today) {
      const occurrenceKey = toLocalDateKey(currentDate);
      const signature = `${rule.id}-${occurrenceKey}`;

      if (!seenKeys.has(signature) && !excludedOccurrences.includes(occurrenceKey)) {
        generatedTransactions.push({
          id: createRecurringOccurrenceId(rule.id, occurrenceKey),
          title: rule.title,
          amount: Number(rule.amount),
          category: rule.category,
          date: occurrenceKey,
          note: rule.note,
          type: "expense",
          createdAt: new Date().toISOString(),
          recurringRuleId: rule.id,
          occurrenceKey,
          isGenerated: true,
        });
        seenKeys.add(signature);
      }

      currentDate = toStartOfDay(addFrequency(currentDate, rule.frequency));
    }
  });

  return generatedTransactions;
}

export function syncRecurringTransactions(recurringRules, existingTransactions) {
  const generatedTransactions = getMissingRecurringTransactions(recurringRules, existingTransactions);

  if (generatedTransactions.length === 0) {
    return {
      transactions: existingTransactions,
      generatedTransactions: [],
    };
  }

  return {
    transactions: [...existingTransactions, ...generatedTransactions],
    generatedTransactions,
  };
}

export function sortTransactionsByDate(transactions) {
  return [...transactions].sort((left, right) => {
    const rightDate = right.date;
    const leftDate = left.date;

    if (rightDate === leftDate) {
      return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
    }

    return rightDate.localeCompare(leftDate);
  });
}

export function filterTransactions(transactions, filters) {
  return transactions.filter((transaction) => {
    const searchMatch = transaction.title.toLowerCase().includes(filters.query.toLowerCase());
    const categoryMatch = filters.category === "all" || transaction.category === filters.category;
    const typeMatch = filters.type === "all" || transaction.type === filters.type;
    const startDateMatch = !filters.startDate || transaction.date >= filters.startDate;
    const endDateMatch = !filters.endDate || transaction.date <= filters.endDate;

    return searchMatch && categoryMatch && typeMatch && startDateMatch && endDateMatch;
  });
}

export function calculateTotals(transactions) {
  return transactions.reduce(
    (totals, transaction) => {
      if (transaction.type === "income") {
        totals.income += Number(transaction.amount);
      } else {
        totals.expenses += Number(transaction.amount);
      }

      totals.balance = totals.income - totals.expenses;
      return totals;
    },
    {
      balance: 0,
      income: 0,
      expenses: 0,
    },
  );
}

export function getCategorySummary(transactions) {
  const expenseTransactions = transactions.filter((transaction) => transaction.type === "expense");
  const categoryTotals = expenseTransactions.reduce((summary, transaction) => {
    summary[transaction.category] = (summary[transaction.category] || 0) + Number(transaction.amount);
    return summary;
  }, {});

  return Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .sort((left, right) => right.value - left.value);
}

export function getMonthlySummary(transactions) {
  const expenseTransactions = transactions.filter((transaction) => transaction.type === "expense");
  const monthTotals = expenseTransactions.reduce((summary, transaction) => {
    const monthKey = transaction.date.slice(0, 7);
    if (!summary[monthKey]) {
      summary[monthKey] = {
        month: formatMonthLabel(`${monthKey}-01`),
        total: 0,
      };
    }
    summary[monthKey].total += Number(transaction.amount);
    return summary;
  }, {});

  return Object.entries(monthTotals)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([, value]) => value);
}

export function getUpcomingRecurring(recurringRules) {
  return recurringRules
    .map((rule) => ({
      ...rule,
      nextDate: getNextOccurrence(rule),
    }))
    .sort((left, right) => {
      if (left.active !== right.active) {
        return left.active ? -1 : 1;
      }

      return new Date(left.nextDate) - new Date(right.nextDate);
    });
}

export function getNextOccurrence(rule) {
  const today = toStartOfDay(new Date());
  let nextDate = toStartOfDay(rule.startDate);
  const excludedOccurrences = rule.excludedOccurrences || [];

  while (
    nextDate < today ||
    excludedOccurrences.includes(toLocalDateKey(nextDate))
  ) {
    nextDate = toStartOfDay(addFrequency(nextDate, rule.frequency));
  }

  return toLocalDateKey(nextDate);
}

export function getCurrentMonthExpenseTotal(transactions) {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  return transactions.reduce((total, transaction) => {
    if (transaction.type !== "expense") {
      return total;
    }

    const transactionDate = toStartOfDay(transaction.date);
    if (
      transactionDate.getMonth() === currentMonth &&
      transactionDate.getFullYear() === currentYear
    ) {
      return total + Number(transaction.amount);
    }

    return total;
  }, 0);
}

export function buildFilteredInsights(transactions, filters) {
  const filteredTransactions = sortTransactionsByDate(filterTransactions(transactions, filters));
  return {
    filteredTransactions,
    totals: calculateTotals(filteredTransactions),
    categorySummary: getCategorySummary(filteredTransactions),
    monthlySummary: getMonthlySummary(filteredTransactions),
  };
}

export function getFilterDefaults() {
  return { ...FILTER_DEFAULTS };
}
