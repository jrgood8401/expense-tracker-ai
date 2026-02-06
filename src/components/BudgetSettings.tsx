"use client";

import { useState } from "react";
import { CATEGORIES, Category, Budget } from "@/types/expense";
import { formatCurrency, CATEGORY_COLORS } from "@/lib/utils";

interface Props {
  budget: Budget;
  onUpdateMonthly: (limit: number) => void;
  onUpdateCategory: (category: Category, limit: number) => void;
}

export default function BudgetSettings({
  budget,
  onUpdateMonthly,
  onUpdateCategory,
}: Props) {
  const [monthlyInput, setMonthlyInput] = useState(
    budget.monthlyLimit > 0 ? budget.monthlyLimit.toString() : ""
  );
  const [saved, setSaved] = useState(false);

  function handleMonthlySubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = parseFloat(monthlyInput);
    if (!isNaN(value) && value >= 0) {
      onUpdateMonthly(value);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Monthly Budget Limit
        </h3>
        <form onSubmit={handleMonthlySubmit} className="flex gap-3">
          <div className="flex-1">
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Enter monthly budget..."
              value={monthlyInput}
              onChange={(e) => setMonthlyInput(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Save
          </button>
        </form>
        {saved && (
          <p className="text-sm text-green-600 mt-2">Budget updated!</p>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Category Limits
        </h3>
        <div className="space-y-4">
          {CATEGORIES.map((cat) => (
            <CategoryLimitRow
              key={cat}
              category={cat}
              limit={budget.categoryLimits[cat] || 0}
              onUpdate={(limit) => onUpdateCategory(cat, limit)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryLimitRow({
  category,
  limit,
  onUpdate,
}: {
  category: Category;
  limit: number;
  onUpdate: (limit: number) => void;
}) {
  const [input, setInput] = useState(limit > 0 ? limit.toString() : "");
  const [editing, setEditing] = useState(false);

  function handleSave() {
    const value = parseFloat(input);
    if (!isNaN(value) && value >= 0) {
      onUpdate(value);
      setEditing(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <span
        className="w-3 h-3 rounded-full flex-shrink-0"
        style={{ backgroundColor: CATEGORY_COLORS[category] }}
      />
      <span className="text-sm font-medium text-gray-700 w-32">
        {category}
      </span>
      {editing ? (
        <div className="flex gap-2 flex-1">
          <input
            type="number"
            step="0.01"
            min="0"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            autoFocus
          />
          <button
            onClick={handleSave}
            className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
          >
            Save
          </button>
          <button
            onClick={() => {
              setInput(limit > 0 ? limit.toString() : "");
              setEditing(false);
            }}
            className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 flex-1">
          <span className="text-sm text-gray-500">
            {limit > 0 ? formatCurrency(limit) : "No limit set"}
          </span>
          <button
            onClick={() => setEditing(true)}
            className="ml-auto px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            {limit > 0 ? "Edit" : "Set Limit"}
          </button>
        </div>
      )}
    </div>
  );
}
