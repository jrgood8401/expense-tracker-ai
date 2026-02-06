import { Expense } from "@/types/expense";
import { formatCurrency } from "./utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  format: "csv" | "json" | "xlsx" | "pdf";
  filter: (expenses: Expense[]) => Expense[];
  columns: string[];
}

export interface CloudService {
  id: string;
  name: string;
  icon: string;
  color: string;
  connected: boolean;
  lastSync?: string;
}

export interface ExportHistoryEntry {
  id: string;
  templateName: string;
  destination: string;
  recordCount: number;
  totalAmount: number;
  timestamp: string;
  status: "completed" | "failed" | "pending";
  shareLink?: string;
}

export interface ScheduleConfig {
  id: string;
  templateId: string;
  frequency: "daily" | "weekly" | "monthly";
  destination: string;
  enabled: boolean;
  lastRun?: string;
  nextRun: string;
}

// ─── Storage helpers ─────────────────────────────────────────────────────────

const HISTORY_KEY = "export-history";
const SCHEDULES_KEY = "export-schedules";
const CONNECTIONS_KEY = "cloud-connections";

export function loadExportHistory(): ExportHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveExportHistory(history: ExportHistoryEntry[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function loadSchedules(): ScheduleConfig[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(SCHEDULES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSchedules(schedules: ScheduleConfig[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
}

export function loadConnections(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const data = localStorage.getItem(CONNECTIONS_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

export function saveConnections(connections: Record<string, boolean>): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(connections));
}

// ─── Templates ───────────────────────────────────────────────────────────────

const currentMonth = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
};

const currentYear = () => String(new Date().getFullYear());

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: "full-export",
    name: "Full Export",
    description: "All expenses, all time",
    icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
    color: "#6366f1",
    format: "csv",
    filter: (e) => e,
    columns: ["Date", "Category", "Amount", "Description"],
  },
  {
    id: "monthly-summary",
    name: "Monthly Summary",
    description: `Current month (${new Date().toLocaleString("default", { month: "long" })})`,
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    color: "#0ea5e9",
    format: "csv",
    filter: (e) => e.filter((x) => x.date.startsWith(currentMonth())),
    columns: ["Date", "Category", "Amount", "Description"],
  },
  {
    id: "tax-report",
    name: "Tax Report",
    description: `Fiscal year ${currentYear()} with totals`,
    icon: "M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z",
    color: "#10b981",
    format: "pdf",
    filter: (e) => e.filter((x) => x.date.startsWith(currentYear())),
    columns: ["Date", "Category", "Amount", "Description"],
  },
  {
    id: "category-breakdown",
    name: "Category Analysis",
    description: "Grouped by spending category",
    icon: "M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z",
    color: "#f59e0b",
    format: "json",
    filter: (e) => e,
    columns: ["Category", "Total", "Count", "Average"],
  },
];

// ─── Cloud services ──────────────────────────────────────────────────────────

export const CLOUD_SERVICES: CloudService[] = [
  { id: "google-sheets", name: "Google Sheets", icon: "sheets", color: "#34a853", connected: false },
  { id: "dropbox", name: "Dropbox", icon: "dropbox", color: "#0061ff", connected: false },
  { id: "onedrive", name: "OneDrive", icon: "onedrive", color: "#0078d4", connected: false },
  { id: "email", name: "Email", icon: "email", color: "#ea4335", connected: false },
  { id: "slack", name: "Slack", icon: "slack", color: "#4a154b", connected: false },
  { id: "notion", name: "Notion", icon: "notion", color: "#000000", connected: false },
];

// ─── Export execution ────────────────────────────────────────────────────────

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function executeTemplateExport(
  template: ExportTemplate,
  expenses: Expense[],
  destination: string
): Promise<ExportHistoryEntry> {
  const filtered = template.filter(
    [...expenses].sort((a, b) => b.date.localeCompare(a.date))
  );

  // Simulate network latency for cloud destinations
  await new Promise((r) => setTimeout(r, destination === "download" ? 400 : 1200));

  if (destination === "download") {
    if (template.id === "category-breakdown") {
      // Build category aggregation for JSON
      const map = new Map<string, { total: number; count: number }>();
      for (const e of filtered) {
        const cur = map.get(e.category) || { total: 0, count: 0 };
        map.set(e.category, { total: cur.total + e.amount, count: cur.count + 1 });
      }
      const data = Array.from(map.entries()).map(([cat, v]) => ({
        category: cat,
        total: formatCurrency(v.total),
        count: v.count,
        average: formatCurrency(v.total / v.count),
      }));
      const json = JSON.stringify({ exportedAt: new Date().toISOString(), categories: data }, null, 2);
      triggerDownload(new Blob([json], { type: "application/json" }), `${template.id}.json`);
    } else {
      const headers = template.columns;
      const rows = filtered.map((e) => [
        e.date,
        e.category,
        e.amount.toFixed(2),
        `"${e.description.replace(/"/g, '""')}"`,
      ]);
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      triggerDownload(new Blob([csv], { type: "text/csv" }), `${template.id}.csv`);
    }
  }

  const totalAmount = filtered.reduce((s, e) => s + e.amount, 0);

  const entry: ExportHistoryEntry = {
    id: crypto.randomUUID(),
    templateName: template.name,
    destination,
    recordCount: filtered.length,
    totalAmount,
    timestamp: new Date().toISOString(),
    status: "completed",
    shareLink: destination !== "download" ? `https://share.expensetracker.app/${crypto.randomUUID().slice(0, 8)}` : undefined,
  };

  const history = loadExportHistory();
  saveExportHistory([entry, ...history].slice(0, 50));

  return entry;
}

// ─── Share link generator ────────────────────────────────────────────────────

export function generateShareId(): string {
  return crypto.randomUUID().slice(0, 8);
}
