// src/app/(DASHBOARD)/layout.tsx
"use client";

import { Suspense, useState } from "react";
import DashboardSidebar from "@/src/components/DashboardSidebar";
import DashboardHeader from "@/src/components/DashboardHeader";
import SessionTimeout from "@/src/components/dashboard/SessionTimeout";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-brand pt-3">
      <Suspense
        fallback={
          <aside
            className={`fixed top-0 left-0 z-50 h-full w-[228px] shrink-0 bg-brand lg:static ${
              isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            }`}
            aria-hidden
          />
        }
      >
        <DashboardSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      </Suspense>

      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-tl-[24px] bg-white">
        <DashboardHeader onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="no-scrollbar flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
      <Suspense fallback={null}>
        <SessionTimeout />
      </Suspense>
    </div>
  );
}
