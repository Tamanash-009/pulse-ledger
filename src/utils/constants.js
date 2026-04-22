export const TRANSACTION_TYPES = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

export const CATEGORIES = ["Food", "Fuel", "Bills", "Travel", "Shopping", "Health", "Salary", "Freelance", "Other"];

export const EXPENSE_CATEGORIES = ["Food", "Fuel", "Bills", "Travel", "Shopping", "Health", "Other"];

export const RECURRING_FREQUENCIES = [
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
];

export const FILTER_DEFAULTS = {
  query: "",
  category: "all",
  type: "all",
  startDate: "",
  endDate: "",
};
