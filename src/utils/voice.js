import { getTodayInputValue } from "./formatters";

const CATEGORY_PATTERNS = [
  { category: "Fuel", keywords: ["fuel", "petrol", "diesel", "gas"] },
  { category: "Food", keywords: ["food", "groceries", "grocery", "lunch", "dinner", "breakfast", "snack"] },
  { category: "Bills", keywords: ["bill", "electricity", "wifi", "internet", "rent", "utility", "phone bill"] },
  { category: "Travel", keywords: ["travel", "taxi", "uber", "ola", "bus", "flight", "train", "metro"] },
  { category: "Shopping", keywords: ["shopping", "amazon", "clothes", "mall", "purchase"] },
  { category: "Health", keywords: ["health", "doctor", "medicine", "pharmacy", "hospital"] },
  { category: "Salary", keywords: ["salary", "paycheck", "pay day"] },
  { category: "Freelance", keywords: ["freelance", "client", "invoice", "project payment"] },
];

const INCOME_HINTS = ["income", "earned", "received", "credited", "salary", "paycheck", "freelance"];
const EXPENSE_HINTS = ["spent", "paid", "bought", "expense", "debit", "purchase"];

function detectCategory(text, type) {
  const matchedCategory = CATEGORY_PATTERNS.find(({ keywords }) =>
    keywords.some((keyword) => text.includes(keyword)),
  );

  if (matchedCategory) {
    return matchedCategory.category;
  }

  return type === "income" ? "Other" : "Other";
}

function deriveType(text) {
  if (INCOME_HINTS.some((keyword) => text.includes(keyword))) {
    return "income";
  }

  if (EXPENSE_HINTS.some((keyword) => text.includes(keyword))) {
    return "expense";
  }

  return "expense";
}

function titleFromTranscript(text, category, type) {
  const phraseMatch =
    text.match(/(?:for|on|towards)\s+([a-zA-Z\s]+)/) ||
    text.match(/(?:salary|income|freelance)\s+for\s+([a-zA-Z\s]+)/);

  if (phraseMatch?.[1]) {
    return toTitleCase(phraseMatch[1].trim());
  }

  if (category && category !== "Other") {
    return category;
  }

  return type === "income" ? "Income entry" : "Expense entry";
}

function toTitleCase(value) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function parseVoiceTransaction(transcript) {
  const cleanText = transcript.replace(/[,]/g, " ").replace(/\s+/g, " ").trim();
  const lowerText = cleanText.toLowerCase();
  const type = deriveType(lowerText);
  const amountMatch = lowerText.match(/(\d+(?:\.\d+)?)/);
  const amount = amountMatch ? amountMatch[1] : "";
  const category = detectCategory(lowerText, type);
  const title = titleFromTranscript(lowerText, category, type);

  return {
    title,
    amount,
    category,
    date: getTodayInputValue(),
    note: cleanText,
    type,
  };
}
