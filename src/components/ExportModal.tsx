"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Expense, CATEGORIES, Category } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import {
  ExportFormat,
  ExportOptions,
  filterExportData,
  performExport,
} from "@/lib/export";

interface ExportModalProps {
  expenses: Expense[];
  isOpen: boolean;
  onClose: () => void;
}

const FORMAT_OPTIONS: { value: ExportFormat; label: string; desc: string; icon: string }[] = [
  { value: "csv", label: "CSV", desc: "Spreadsheet-compatible", icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" },
  { value: "json", label: "JSON", desc: "Structured data format", icon: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" },
  { value: "pdf", label: "PDF", desc: "Printable report", icon: "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" },
];

export default function ExportModal({ expenses, isOpen, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [filename, setFilename] = useState(() => `expenses-${new Date().toISOString().split("T")[0]}`);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const filteredExpenses = useMemo(
    () => filterExportData(expenses, { startDate, endDate, categories: selectedCategories }),
    [expenses, startDate, endDate, selectedCategories]
  );

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  const toggleCategory = useCallback((cat: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setStartDate("");
    setEndDate("");
    setSelectedCategories([]);
  }, []);

  const handleExport = useCallback(async () => {
    if (filteredExpenses.length === 0) return;
    setIsExporting(true);
    setExportSuccess(false);
    try {
      const options: ExportOptions = {
        format,
        filename,
        startDate,
        endDate,
        categories: selectedCategories,
      };
      await performExport(filteredExpenses, options);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } finally {
      setIsExporting(false);
    }
  }, [filteredExpenses, format, filename, startDate, endDate, selectedCategories]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Close on backdrop click
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    },
    [onClose]
  );

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setExportSuccess(false);
      setIsExporting(false);
      setShowPreview(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const hasFilters = startDate || endDate || selectedCategories.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm pt-[5vh] overflow-y-auto pb-10"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 animate-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Export Data</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Configure and download your expense data
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Format Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Export Format
            </label>
            <div className="grid grid-cols-3 gap-3">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFormat(opt.value)}
                  className={`relative flex flex-col items-center gap-1.5 p-4 rounded-xl border-2 transition-all ${
                    format === opt.value
                      ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <svg
                    className={`w-6 h-6 ${format === opt.value ? "text-indigo-600" : "text-gray-400"}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d={opt.icon} />
                  </svg>
                  <span className={`text-sm font-semibold ${format === opt.value ? "text-indigo-600" : "text-gray-700"}`}>
                    {opt.label}
                  </span>
                  <span className="text-xs text-gray-500">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Filename */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filename
            </label>
            <div className="flex">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="flex-1 rounded-l-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter filename"
              />
              <span className="inline-flex items-center px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-sm text-gray-500">
                .{format}
              </span>
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Range
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categories
              {selectedCategories.length > 0 && (
                <span className="ml-2 text-xs font-normal text-gray-500">
                  ({selectedCategories.length} selected)
                </span>
              )}
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            {selectedCategories.length === 0 && (
              <p className="text-xs text-gray-400 mt-1.5">
                No filter applied — all categories will be exported
              </p>
            )}
          </div>

          {/* Summary Bar */}
          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
            <div className="flex items-center gap-4 text-sm">
              <div>
                <span className="text-gray-500">Records: </span>
                <span className="font-semibold text-gray-900">{filteredExpenses.length}</span>
                {filteredExpenses.length !== expenses.length && (
                  <span className="text-gray-400 ml-1">of {expenses.length}</span>
                )}
              </div>
              <div className="w-px h-4 bg-gray-300" />
              <div>
                <span className="text-gray-500">Total: </span>
                <span className="font-semibold text-gray-900">{formatCurrency(totalAmount)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-gray-500 hover:text-gray-700 underline"
                >
                  Clear filters
                </button>
              )}
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                {showPreview ? "Hide preview" : "Preview data"}
              </button>
            </div>
          </div>

          {/* Preview Table */}
          {showPreview && (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs uppercase tracking-wider">Date</th>
                      <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs uppercase tracking-wider">Category</th>
                      <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs uppercase tracking-wider">Description</th>
                      <th className="text-right px-4 py-2.5 font-medium text-gray-600 text-xs uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredExpenses.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                          No expenses match your filters
                        </td>
                      </tr>
                    ) : (
                      filteredExpenses
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .slice(0, 50)
                        .map((e) => (
                          <tr key={e.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{e.date}</td>
                            <td className="px-4 py-2.5">
                              <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                                {e.category}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-gray-800 truncate max-w-[200px]">{e.description}</td>
                            <td className="px-4 py-2.5 text-right font-medium text-gray-900 tabular-nums">{formatCurrency(e.amount)}</td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
              {filteredExpenses.length > 50 && (
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 text-xs text-gray-500 text-center">
                  Showing first 50 of {filteredExpenses.length} records
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-3">
            {exportSuccess && (
              <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Exported!
              </span>
            )}
            <button
              onClick={handleExport}
              disabled={isExporting || filteredExpenses.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export {format.toUpperCase()}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
