import { Expense, Category } from "@/types/expense";
import { parseISO, isWithinInterval, format } from "date-fns";
import { formatCurrency } from "./utils";

export type ExportFormat = "csv" | "json" | "pdf";

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate: string;
  endDate: string;
  categories: Category[];
}

export function filterExportData(
  expenses: Expense[],
  options: Pick<ExportOptions, "startDate" | "endDate" | "categories">
): Expense[] {
  return expenses.filter((expense) => {
    if (options.categories.length > 0 && !options.categories.includes(expense.category)) {
      return false;
    }

    if (options.startDate && options.endDate) {
      const d = parseISO(expense.date);
      const start = parseISO(options.startDate);
      const end = parseISO(options.endDate);
      if (!isWithinInterval(d, { start, end })) {
        return false;
      }
    } else if (options.startDate) {
      if (expense.date < options.startDate) return false;
    } else if (options.endDate) {
      if (expense.date > options.endDate) return false;
    }

    return true;
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAsCSV(expenses: Expense[], filename: string): void {
  const headers = ["Date", "Category", "Amount", "Description"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, filename.endsWith(".csv") ? filename : `${filename}.csv`);
}

export function exportAsJSON(expenses: Expense[], filename: string): void {
  const data = expenses.map((e) => ({
    date: e.date,
    category: e.category,
    amount: e.amount,
    description: e.description,
  }));

  const json = JSON.stringify({ exportedAt: new Date().toISOString(), count: data.length, expenses: data }, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
  triggerDownload(blob, filename.endsWith(".json") ? filename : `${filename}.json`);
}

export function exportAsPDF(expenses: Expense[], filename: string): void {
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const dateRange =
    expenses.length > 0
      ? `${expenses[expenses.length - 1].date} to ${expenses[0].date}`
      : "N/A";

  const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Expense Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 40px; color: #1f2937; }
    .header { margin-bottom: 32px; border-bottom: 2px solid #4f46e5; padding-bottom: 16px; }
    .header h1 { font-size: 24px; color: #4f46e5; }
    .header p { font-size: 12px; color: #6b7280; margin-top: 4px; }
    .meta { display: flex; gap: 32px; margin-bottom: 24px; }
    .meta-item { font-size: 13px; }
    .meta-item strong { display: block; font-size: 11px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em; margin-bottom: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #f3f4f6; text-align: left; padding: 10px 12px; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #374151; border-bottom: 2px solid #e5e7eb; }
    td { padding: 10px 12px; border-bottom: 1px solid #f3f4f6; }
    tr:hover { background: #f9fafb; }
    .amount { text-align: right; font-variant-numeric: tabular-nums; }
    .total-row { font-weight: 700; border-top: 2px solid #e5e7eb; background: #f9fafb; }
    .footer { margin-top: 32px; font-size: 11px; color: #9ca3af; text-align: center; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Expense Report</h1>
    <p>Generated on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
  </div>
  <div class="meta">
    <div class="meta-item"><strong>Records</strong>${expenses.length} expenses</div>
    <div class="meta-item"><strong>Date Range</strong>${dateRange}</div>
    <div class="meta-item"><strong>Total</strong>${formatCurrency(totalAmount)}</div>
  </div>
  <table>
    <thead>
      <tr><th>Date</th><th>Category</th><th>Description</th><th class="amount">Amount</th></tr>
    </thead>
    <tbody>
      ${expenses
        .map(
          (e) =>
            `<tr><td>${format(parseISO(e.date), "MMM d, yyyy")}</td><td>${e.category}</td><td>${e.description}</td><td class="amount">${formatCurrency(e.amount)}</td></tr>`
        )
        .join("")}
      <tr class="total-row"><td colspan="3">Total</td><td class="amount">${formatCurrency(totalAmount)}</td></tr>
    </tbody>
  </table>
  <div class="footer">Expense Tracker &mdash; Exported Report</div>
  <script>window.onload = function() { window.print(); }</script>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function performExport(
  expenses: Expense[],
  options: ExportOptions
): Promise<void> {
  // Simulate brief processing time for UX feedback
  await new Promise((resolve) => setTimeout(resolve, 600));

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  switch (options.format) {
    case "csv":
      exportAsCSV(sorted, options.filename);
      break;
    case "json":
      exportAsJSON(sorted, options.filename);
      break;
    case "pdf":
      exportAsPDF(sorted, options.filename);
      break;
  }
}
