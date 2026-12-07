"use client";

import { useEffect, type ReactNode } from "react";
import { PIcon } from "./icons";

function useEscape(onClose: () => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, enabled]);
}

export function Drawer({
  label,
  title,
  subtitle,
  onClose,
  footer,
  children,
  escapeEnabled = true,
}: {
  label: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
  /** Turn off while a dialog is stacked on top so Escape only closes the dialog. */
  escapeEnabled?: boolean;
}) {
  useEscape(onClose, escapeEnabled);

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-[#1B2430]/40"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold tracking-tight text-[#1B2430]">{title}</h2>
            {subtitle ? <p className="mt-1 text-[12px] text-[#8B93A1]">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1 text-[#1B2430] hover:bg-[#F2F4F7]"
          >
            <PIcon name="close" size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">{children}</div>

        {footer ? <div className="border-t border-[#ECEEF2] px-6 py-4">{footer}</div> : null}
      </aside>
    </div>
  );
}

export function Dialog({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEscape(onClose, true);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1B2430]/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="w-full max-w-[400px] rounded-2xl bg-white p-6 shadow-2xl"
      >
        {children}
      </div>
    </div>
  );
}
