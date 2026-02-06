"use client";

import ClientShell from "@/components/ClientShell";
import { useApp } from "@/components/AppProvider";
import SummaryCards from "@/components/SummaryCards";
import Charts from "@/components/Charts";

function AnalyticsContent() {
  const { expenses, isLoaded } = useApp();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Visualize your spending patterns
        </p>
      </div>

      <SummaryCards expenses={expenses} />
      <Charts expenses={expenses} />
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <ClientShell>
      <AnalyticsContent />
    </ClientShell>
  );
}
