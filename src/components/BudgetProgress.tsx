"use client";

import { Expense, Budget, BudgetStatus, Category } from "@/types/expense";
import { CATEGORIES } from "@/types/expense";
import { formatCurrency, getBudgetOverview, CATEGORY_COLORS } from "@/lib/utils";

interface Props {
  expenses: Expense[];
  budget: Budget;
}

function ProgressBar({ status }: { status: BudgetStatus }) {
  const barColor =
    status.alertLevel === "exceeded"
      ? "bg-red-500"
      : status.alertLevel === "warning"
        ? "bg-amber-500"
        : "bg-emerald-500";

  const bgColor =
    status.alertLevel === "exceeded"
      ? "bg-red-50"
      : status.alertLevel === "warning"
        ? "bg-amber-50"
        : "bg-gray-100";

  const textColor =
    status.alertLevel === "exceeded"
      ? "text-red-700"
      : status.alertLevel === "warning"
        ? "text-amber-700"
        : "text-gray-700";

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className={`font-medium ${textColor}`}>
          {formatCurrency(status.spent)} / {formatCurrency(status.limit)}
        </span>
        <span className={`font-medium ${textColor}`}>
          {Math.round(status.percentage)}%
        </span>
      </div>
      <div className={`w-full h-2.5 rounded-full ${bgColor}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${Math.min(status.percentage, 100)}%` }}
        />
      </div>
      {status.alertLevel === "exceeded" && (
        <p className="text-xs text-red-600 mt-1 font-medium">
          Over budget by {formatCurrency(status.spent - status.limit)}
        </p>
      )}
      {status.alertLevel === "warning" && (
        <p className="text-xs text-amber-600 mt-1 font-medium">
          Approaching limit - {formatCurrency(status.limit - status.spent)} remaining
        </p>
      )}
    </div>
  );
}

export default function BudgetProgress({ expenses, budget }: Props) {
  const overview = getBudgetOverview(expenses, budget);

  if (!overview.overall && Object.keys(overview.byCategory).length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <svg
          className="mx-auto h-12 w-12 text-gray-300 mb-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
        <p className="font-medium">No budgets set</p>
        <p className="text-sm">Set a monthly or category budget to track your spending.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {overview.overall && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Monthly Budget
          </h3>
          <ProgressBar status={overview.overall} />
        </div>
      )}

      {Object.keys(overview.byCategory).length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Category Budgets
          </h3>
          <div className="space-y-5">
            {CATEGORIES.map((cat) => {
              const status = overview.byCategory[cat];
              if (!status) return null;
              return (
                <div key={cat}>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {cat}
                    </span>
                  </div>
                  <ProgressBar status={status} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
