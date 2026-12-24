"use client";

import { Suspense, useState } from "react";
import DashboardSidebar from "@/src/components/DashboardSidebar";
import DashboardHeader from "@/src/components/DashboardHeader";
import SessionTimeout from "@/src/components/dashboard/SessionTimeout";
import RequireLogin from "./RequireLogin";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <Suspense fallback={null}>
      <RequireLogin>
        <div className="flex h-screen overflow-x-hidden bg-brand pt-3">
          <Suspense
            fallback={
              <aside
                className={`fixed top-0 left-0 z-50 h-full w-[min(228px,85vw)] bg-brand lg:static lg:w-[228px] lg:shrink-0 ${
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

          <div className="flex min-h-0 min-w-0 w-full max-w-full flex-1 flex-col overflow-hidden rounded-tl-[24px] bg-white">
            <DashboardHeader onMenuClick={() => setIsSidebarOpen(true)} />
            <main className="no-scrollbar min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pb-10 pt-6 sm:px-6 lg:px-8">
              <div className="dashboard-page w-full min-w-0 max-w-full">{children}</div>
            </main>
          </div>
          <Suspense fallback={null}>
            <SessionTimeout />
          </Suspense>
        </div>
      </RequireLogin>
    </Suspense>
  );
}
