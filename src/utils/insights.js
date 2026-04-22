import { formatCurrency, formatPercentage, formatShortDate } from "./formatters";
import { calculateTotals, getCategorySummary } from "./transactions";

function groupMonthlyExpenses(transactions) {
  return transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((summary, transaction) => {
      const monthKey = transaction.date.slice(0, 7);
      summary[monthKey] = (summary[monthKey] || 0) + Number(transaction.amount);
      return summary;
    }, {});
}

function getMonthOverMonthSignal(transactions) {
  const monthlyTotals = Object.entries(groupMonthlyExpenses(transactions)).sort(([left], [right]) =>
    left.localeCompare(right),
  );

  if (monthlyTotals.length < 2) {
    return null;
  }

  const [, previousValue] = monthlyTotals[monthlyTotals.length - 2];
  const [, currentValue] = monthlyTotals[monthlyTotals.length - 1];
  const difference = currentValue - previousValue;
  const change = previousValue > 0 ? (difference / previousValue) * 100 : 100;

  return {
    difference,
    change,
  };
}

function getTopCategoryInsight(transactions) {
  const categorySummary = getCategorySummary(transactions);
  if (categorySummary.length === 0) {
    return null;
  }

  const totalExpense = categorySummary.reduce((sum, item) => sum + item.value, 0);
  const topCategory = categorySummary[0];
  const share = totalExpense > 0 ? (topCategory.value / totalExpense) * 100 : 0;

  return {
    title: `${topCategory.name} is leading your spend`,
    tone: share >= 40 ? "warning" : "positive",
    description: `${formatCurrency(topCategory.value)} has gone to ${topCategory.name}, or ${formatPercentage(
      share,
    )} of filtered expenses.`,
  };
}

function getSavingsInsight(transactions) {
  const totals = calculateTotals(transactions);
  if (totals.income <= 0) {
    return null;
  }

  const savings = totals.balance;
  const savingsRate = totals.income > 0 ? (savings / totals.income) * 100 : 0;

  return {
    title: savings >= 0 ? "You are still net positive" : "Expenses are outpacing income",
    tone: savings >= 0 ? "positive" : "warning",
    description: `Current balance is ${formatCurrency(savings)} with a savings rate of ${formatPercentage(
      savingsRate,
    )}.`,
  };
}

function getBudgetInsight(currentMonthExpenseTotal, monthlyBudget) {
  const limit = Number(monthlyBudget || 0);
  if (!limit) {
    return null;
  }

  const usage = (currentMonthExpenseTotal / limit) * 100;
  return {
    title: usage > 100 ? "Budget limit crossed" : "Budget pacing check",
    tone: usage > 100 ? "warning" : usage > 80 ? "neutral" : "positive",
    description:
      usage > 100
        ? `You are ${formatCurrency(currentMonthExpenseTotal - limit)} above this month's budget.`
        : `You have used ${formatPercentage(usage)} of your monthly budget so far.`,
  };
}

function getLargestExpenseInsight(transactions) {
  const expenseTransactions = transactions.filter((transaction) => transaction.type === "expense");
  if (expenseTransactions.length === 0) {
    return null;
  }

  const largestExpense = expenseTransactions.reduce((largest, transaction) =>
    Number(transaction.amount) > Number(largest.amount) ? transaction : largest,
  );

  return {
    title: "Largest recent outflow",
    tone: "neutral",
    description: `${largestExpense.title} was the biggest expense at ${formatCurrency(
      largestExpense.amount,
    )} on ${formatShortDate(largestExpense.date)}.`,
  };
}

function getTrendInsight(transactions) {
  const monthOverMonthSignal = getMonthOverMonthSignal(transactions);
  if (!monthOverMonthSignal) {
    return null;
  }

  const increase = monthOverMonthSignal.difference >= 0;
  return {
    title: increase ? "Spending is trending upward" : "Spending cooled this month",
    tone: increase ? "warning" : "positive",
    description: `Month-over-month expenses changed by ${formatCurrency(
      Math.abs(monthOverMonthSignal.difference),
    )} (${formatPercentage(Math.abs(monthOverMonthSignal.change))}).`,
  };
}

export function buildSpendingInsights({
  transactions,
  monthlyBudget,
  currentMonthExpenseTotal,
}) {
  const candidates = [
    getTopCategoryInsight(transactions),
    getTrendInsight(transactions),
    getSavingsInsight(transactions),
    getBudgetInsight(currentMonthExpenseTotal, monthlyBudget),
    getLargestExpenseInsight(transactions),
  ].filter(Boolean);

  return candidates.slice(0, 4);
}
