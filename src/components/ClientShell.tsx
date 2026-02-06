"use client";

import { ReactNode } from "react";
import AppProvider from "./AppProvider";
import ThemeProvider from "./ThemeProvider";
import Navigation from "./Navigation";

export default function ClientShell({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AppProvider>
        <Navigation />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
      </AppProvider>
    </ThemeProvider>
  );
}
