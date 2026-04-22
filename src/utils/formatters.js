const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function parseDateValue(dateValue) {
  if (dateValue instanceof Date) {
    return new Date(dateValue);
  }

  if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return new Date(`${dateValue}T00:00:00`);
  }

  return new Date(dateValue);
}

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value || 0));
}

export function formatShortDate(dateValue) {
  if (!dateValue) {
    return "No date";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parseDateValue(dateValue));
}

export function formatDateTime(dateValue) {
  if (!dateValue) {
    return "Not synced yet";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(parseDateValue(dateValue));
}

export function formatMonthLabel(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  }).format(parseDateValue(dateValue));
}

export function toLocalDateKey(dateValue) {
  const date = parseDateValue(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toStartOfDay(dateValue) {
  const date = parseDateValue(dateValue);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function getTodayInputValue() {
  return toLocalDateKey(new Date());
}

export function getRelativeDateLabel(dateValue) {
  const currentDate = toStartOfDay(new Date());
  const targetDate = toStartOfDay(dateValue);
  const diffInDays = Math.round((targetDate - currentDate) / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return "Today";
  }

  if (diffInDays === 1) {
    return "Tomorrow";
  }

  if (diffInDays > 1) {
    return `In ${diffInDays} days`;
  }

  return formatShortDate(dateValue);
}

export function formatPercentage(value) {
  return `${Math.round(Number(value || 0))}%`;
}
