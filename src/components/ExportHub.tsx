"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Expense, CATEGORIES, Category } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import {
  EXPORT_TEMPLATES,
  CLOUD_SERVICES,
  ExportTemplate,
  ExportHistoryEntry,
  ScheduleConfig,
  CloudService,
  executeTemplateExport,
  loadExportHistory,
  loadSchedules,
  saveSchedules,
  loadConnections,
  saveConnections,
  generateShareId,
} from "@/lib/cloud-export";

// ─── Types ───────────────────────────────────────────────────────────────────

type Tab = "templates" | "integrations" | "history" | "schedule";

interface ExportHubProps {
  expenses: Expense[];
  isOpen: boolean;
  onClose: () => void;
}

// ─── Cloud service icons (inline SVG paths) ─────────────────────────────────

function ServiceIcon({ service, className }: { service: string; className?: string }) {
  const cn = className || "w-5 h-5";
  switch (service) {
    case "sheets":
      return (
        <svg className={cn} viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 11V9h-5V4H6v16h12v-2h-5v-3h5v-2h-5v-2h5zM6 2h8l6 6v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
        </svg>
      );
    case "dropbox":
      return (
        <svg className={cn} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 6.5L6 10l6 3.5L18 10l-6-3.5zM6 17l6 3.5L18 17l-6-3.5L6 17zM12 2L6 5.5 12 9l6-3.5L12 2zM6 10l6 3.5 6-3.5" />
        </svg>
      );
    case "email":
      return (
        <svg className={cn} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
      );
    case "slack":
      return (
        <svg className={cn} viewBox="0 0 24 24" fill="currentColor">
          <path d="M5.042 15.165a2.528 2.528 0 01-2.52 2.523A2.528 2.528 0 010 15.165a2.527 2.527 0 012.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 012.521-2.52 2.527 2.527 0 012.521 2.52v6.313A2.528 2.528 0 018.834 24a2.528 2.528 0 01-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 01-2.521-2.52A2.528 2.528 0 018.834 0a2.528 2.528 0 012.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 012.521 2.521 2.528 2.528 0 01-2.521 2.521H2.522A2.528 2.528 0 010 8.834a2.528 2.528 0 012.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 012.522-2.521A2.528 2.528 0 0124 8.834a2.528 2.528 0 01-2.522 2.521h-2.522V8.834zm-1.27 0a2.528 2.528 0 01-2.523 2.521 2.527 2.527 0 01-2.52-2.521V2.522A2.527 2.527 0 0115.163 0a2.528 2.528 0 012.523 2.522v6.312zM15.163 18.956a2.528 2.528 0 012.523 2.522A2.528 2.528 0 0115.163 24a2.527 2.527 0 01-2.52-2.522v-2.522h2.52zm0-1.27a2.527 2.527 0 01-2.52-2.523 2.527 2.527 0 012.52-2.52h6.315A2.528 2.528 0 0124 15.163a2.528 2.528 0 01-2.522 2.523h-6.315z" />
        </svg>
      );
    default:
      return (
        <svg className={cn} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
        </svg>
      );
  }
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function ExportHub({ expenses, isOpen, onClose }: ExportHubProps) {
  const [activeTab, setActiveTab] = useState<Tab>("templates");
  const [history, setHistory] = useState<ExportHistoryEntry[]>([]);
  const [schedules, setSchedules] = useState<ScheduleConfig[]>([]);
  const [connections, setConnections] = useState<Record<string, boolean>>({});
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [lastExportResult, setLastExportResult] = useState<ExportHistoryEntry | null>(null);
  const [showSharePopup, setShowSharePopup] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [showEmailForm, setShowEmailForm] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Load persisted state
  useEffect(() => {
    if (isOpen) {
      setHistory(loadExportHistory());
      setSchedules(loadSchedules());
      setConnections(loadConnections());
      setLastExportResult(null);
      setShowSharePopup(null);
      setShowEmailForm(null);
    }
  }, [isOpen]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  const handleExport = useCallback(
    async (template: ExportTemplate, destination: string) => {
      setExportingId(template.id + destination);
      try {
        const result = await executeTemplateExport(template, expenses, destination);
        setHistory((prev) => [result, ...prev].slice(0, 50));
        setLastExportResult(result);
        setTimeout(() => setLastExportResult(null), 4000);
      } finally {
        setExportingId(null);
      }
    },
    [expenses]
  );

  const toggleConnection = useCallback(
    async (serviceId: string) => {
      setConnectingId(serviceId);
      // Simulate OAuth/connection flow
      await new Promise((r) => setTimeout(r, 1500));
      const updated = { ...connections, [serviceId]: !connections[serviceId] };
      setConnections(updated);
      saveConnections(updated);
      setConnectingId(null);
    },
    [connections]
  );

  const toggleSchedule = useCallback(
    (templateId: string, frequency: "daily" | "weekly" | "monthly") => {
      setSchedules((prev) => {
        const existing = prev.find((s) => s.templateId === templateId);
        let updated: ScheduleConfig[];
        if (existing) {
          updated = prev.filter((s) => s.templateId !== templateId);
        } else {
          const now = new Date();
          const next = new Date(now);
          if (frequency === "daily") next.setDate(next.getDate() + 1);
          else if (frequency === "weekly") next.setDate(next.getDate() + 7);
          else next.setMonth(next.getMonth() + 1);

          updated = [
            ...prev,
            {
              id: crypto.randomUUID(),
              templateId,
              frequency,
              destination: "email",
              enabled: true,
              nextRun: next.toISOString(),
            },
          ];
        }
        saveSchedules(updated);
        return updated;
      });
    },
    []
  );

  const connectedCount = useMemo(
    () => Object.values(connections).filter(Boolean).length,
    [connections]
  );

  if (!isOpen) return null;

  const tabs: { id: Tab; label: string; badge?: number }[] = [
    { id: "templates", label: "Templates" },
    { id: "integrations", label: "Integrations", badge: connectedCount || undefined },
    { id: "history", label: "History", badge: history.length || undefined },
    { id: "schedule", label: "Schedule", badge: schedules.length || undefined },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Slide-over panel */}
      <div
        ref={panelRef}
        className="relative w-full max-w-lg bg-white shadow-2xl flex flex-col animate-slide-in"
      >
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Export Hub</h2>
                <p className="text-sm text-indigo-200">{expenses.length} records available</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Success toast */}
          {lastExportResult && (
            <div className="mt-3 bg-white/20 rounded-lg px-3 py-2 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 text-green-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>
                Exported {lastExportResult.recordCount} records ({formatCurrency(lastExportResult.totalAmount)})
                {lastExportResult.shareLink && " — link copied!"}
              </span>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 mt-4 bg-white/10 rounded-lg p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-indigo-200 hover:text-white hover:bg-white/10"
                }`}
              >
                {tab.label}
                {tab.badge !== undefined && (
                  <span className={`ml-1.5 inline-flex items-center justify-center w-5 h-5 text-xs rounded-full ${
                    activeTab === tab.id ? "bg-indigo-100 text-indigo-700" : "bg-white/20"
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "templates" && (
            <TemplatesTab
              expenses={expenses}
              templates={EXPORT_TEMPLATES}
              exportingId={exportingId}
              onExport={handleExport}
              connections={connections}
              showEmailForm={showEmailForm}
              setShowEmailForm={setShowEmailForm}
              emailInput={emailInput}
              setEmailInput={setEmailInput}
            />
          )}
          {activeTab === "integrations" && (
            <IntegrationsTab
              services={CLOUD_SERVICES}
              connections={connections}
              connectingId={connectingId}
              onToggle={toggleConnection}
            />
          )}
          {activeTab === "history" && (
            <HistoryTab
              history={history}
              showSharePopup={showSharePopup}
              setShowSharePopup={setShowSharePopup}
            />
          )}
          {activeTab === "schedule" && (
            <ScheduleTab
              templates={EXPORT_TEMPLATES}
              schedules={schedules}
              onToggle={toggleSchedule}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Templates Tab ───────────────────────────────────────────────────────────

function TemplatesTab({
  expenses,
  templates,
  exportingId,
  onExport,
  connections,
  showEmailForm,
  setShowEmailForm,
  emailInput,
  setEmailInput,
}: {
  expenses: Expense[];
  templates: ExportTemplate[];
  exportingId: string | null;
  onExport: (t: ExportTemplate, dest: string) => void;
  connections: Record<string, boolean>;
  showEmailForm: string | null;
  setShowEmailForm: (id: string | null) => void;
  emailInput: string;
  setEmailInput: (v: string) => void;
}) {
  return (
    <div className="p-4 space-y-3">
      <p className="text-xs text-gray-500 uppercase tracking-wider font-medium px-1">
        Choose a template to export
      </p>
      {templates.map((t) => {
        const filtered = t.filter(expenses);
        const total = filtered.reduce((s, e) => s + e.amount, 0);
        const isExportingDownload = exportingId === t.id + "download";
        const isExportingEmail = exportingId === t.id + "email";
        const isExportingCloud = exportingId?.startsWith(t.id) && !isExportingDownload && !isExportingEmail;

        return (
          <div key={t.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: t.color + "15" }}>
                  <svg className="w-5 h-5" style={{ color: t.color }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={t.icon} />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 text-sm">{t.name}</h3>
                    <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-xs uppercase">{t.format}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{t.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span>{filtered.length} records</span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full" />
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <button
                  onClick={() => onExport(t, "download")}
                  disabled={isExportingDownload || filtered.length === 0}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {isExportingDownload ? (
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  )}
                  Download
                </button>

                <button
                  onClick={() => setShowEmailForm(showEmailForm === t.id ? null : t.id)}
                  disabled={filtered.length === 0}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Email
                </button>

                <button
                  onClick={() => onExport(t, "cloud")}
                  disabled={isExportingCloud || filtered.length === 0}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
                >
                  {isExportingCloud ? (
                    <div className="w-3.5 h-3.5 border-2 border-gray-400/30 border-t-gray-500 rounded-full animate-spin" />
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  )}
                  Cloud
                </button>
              </div>

              {/* Email form */}
              {showEmailForm === t.id && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="recipient@email.com"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                    <button
                      onClick={() => {
                        onExport(t, "email");
                        setShowEmailForm(null);
                        setEmailInput("");
                      }}
                      disabled={isExportingEmail || !emailInput.includes("@")}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                      {isExportingEmail ? "Sending..." : "Send"}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5">
                    Report will be sent as a {t.format.toUpperCase()} attachment
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Integrations Tab ────────────────────────────────────────────────────────

function IntegrationsTab({
  services,
  connections,
  connectingId,
  onToggle,
}: {
  services: CloudService[];
  connections: Record<string, boolean>;
  connectingId: string | null;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="p-4 space-y-4">
      <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-xl p-4 border border-indigo-100">
        <h3 className="text-sm font-semibold text-indigo-900">Connect your services</h3>
        <p className="text-xs text-indigo-600 mt-1">
          Link cloud storage and communication tools to export directly from your dashboard.
        </p>
      </div>

      <div className="space-y-2">
        {services.map((svc) => {
          const connected = connections[svc.id] || false;
          const connecting = connectingId === svc.id;

          return (
            <div
              key={svc.id}
              className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                connected
                  ? "border-green-200 bg-green-50/50"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: svc.color + "15", color: svc.color }}
                >
                  <ServiceIcon service={svc.icon} />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">{svc.name}</h4>
                  <p className="text-xs text-gray-500">
                    {connected ? (
                      <span className="text-green-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block" />
                        Connected
                      </span>
                    ) : (
                      "Not connected"
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onToggle(svc.id)}
                disabled={connecting}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-all ${
                  connecting
                    ? "bg-gray-100 text-gray-400"
                    : connected
                      ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                {connecting ? (
                  <span className="flex items-center gap-1.5">
                    <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin" />
                    Connecting...
                  </span>
                ) : connected ? (
                  "Disconnect"
                ) : (
                  "Connect"
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── History Tab ─────────────────────────────────────────────────────────────

function HistoryTab({
  history,
  showSharePopup,
  setShowSharePopup,
}: {
  history: ExportHistoryEntry[];
  showSharePopup: string | null;
  setShowSharePopup: (id: string | null) => void;
}) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
          <svg className="w-7 h-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-gray-900">No export history</h3>
        <p className="text-xs text-gray-500 mt-1 max-w-xs">
          Your exports will appear here. Use a template to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-2">
      <p className="text-xs text-gray-500 uppercase tracking-wider font-medium px-1 mb-1">
        Recent exports
      </p>
      {history.map((entry) => {
        const date = new Date(entry.timestamp);
        const timeAgo = getTimeAgo(date);
        const isShareOpen = showSharePopup === entry.id;

        return (
          <div key={entry.id} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-medium text-gray-900">{entry.templateName}</h4>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    entry.status === "completed" ? "bg-green-500" : entry.status === "failed" ? "bg-red-500" : "bg-yellow-500"
                  }`} />
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                  <span>{entry.recordCount} records</span>
                  <span className="w-1 h-1 bg-gray-300 rounded-full" />
                  <span>{formatCurrency(entry.totalAmount)}</span>
                  <span className="w-1 h-1 bg-gray-300 rounded-full" />
                  <span>{timeAgo}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowSharePopup(isShareOpen ? null : entry.id)}
                  className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Share"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Share popup */}
            {isShareOpen && (
              <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={entry.shareLink || `https://share.expensetracker.app/${generateShareId()}`}
                    className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-600 font-mono"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        entry.shareLink || `https://share.expensetracker.app/${generateShareId()}`
                      );
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <div className="flex items-center gap-3 justify-center pt-1">
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors" title="QR Code">
                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zm0 9.75c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zm9.75-9.75c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                    </svg>
                  </button>
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors" title="Email">
                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  </button>
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors" title="Slack">
                    <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M5.042 15.165a2.528 2.528 0 01-2.52 2.523A2.528 2.528 0 010 15.165a2.527 2.527 0 012.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 012.521-2.52 2.527 2.527 0 012.521 2.52v6.313A2.528 2.528 0 018.834 24a2.528 2.528 0 01-2.521-2.522v-6.313z" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Schedule Tab ────────────────────────────────────────────────────────────

function ScheduleTab({
  templates,
  schedules,
  onToggle,
}: {
  templates: ExportTemplate[];
  schedules: ScheduleConfig[];
  onToggle: (templateId: string, freq: "daily" | "weekly" | "monthly") => void;
}) {
  return (
    <div className="p-4 space-y-4">
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-100">
        <h3 className="text-sm font-semibold text-amber-900">Automatic Backups</h3>
        <p className="text-xs text-amber-700 mt-1">
          Schedule recurring exports delivered to your email or cloud storage.
        </p>
      </div>

      <div className="space-y-3">
        {templates.map((t) => {
          const schedule = schedules.find((s) => s.templateId === t.id);
          const isScheduled = !!schedule;

          return (
            <div
              key={t.id}
              className={`rounded-xl border p-4 transition-all ${
                isScheduled
                  ? "border-indigo-200 bg-indigo-50/30"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: t.color + "15" }}
                  >
                    <svg className="w-4 h-4" style={{ color: t.color }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={t.icon} />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">{t.name}</h4>
                    {isScheduled ? (
                      <p className="text-xs text-indigo-600">
                        {schedule.frequency.charAt(0).toUpperCase() + schedule.frequency.slice(1)} — next: {new Date(schedule.nextRun).toLocaleDateString()}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500">Not scheduled</p>
                    )}
                  </div>
                </div>

                {isScheduled ? (
                  <button
                    onClick={() => onToggle(t.id, schedule.frequency)}
                    className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    Remove
                  </button>
                ) : null}
              </div>

              {!isScheduled && (
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  {(["daily", "weekly", "monthly"] as const).map((freq) => (
                    <button
                      key={freq}
                      onClick={() => onToggle(t.id, freq)}
                      className="flex-1 px-2 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-indigo-100 hover:text-indigo-700 transition-colors capitalize"
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
