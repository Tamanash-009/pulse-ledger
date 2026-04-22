export function exportTransactionsToCsv(transactions) {
  const headers = ["Type", "Title", "Amount", "Category", "Date", "Note"];

  const rows = transactions.map((transaction) => [
    transaction.type,
    transaction.title,
    transaction.amount,
    transaction.category,
    transaction.date,
    transaction.note || "",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
