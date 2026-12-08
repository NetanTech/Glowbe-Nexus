"use client";

import { useEffect, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { cleanAmount, formatAmountInput } from "./wallet-utils";

export const btnPrimary =
  "w-full rounded-lg bg-[#23406A] px-4 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#1B3354] disabled:cursor-not-allowed disabled:bg-[#B8C0CC] disabled:hover:bg-[#B8C0CC]";

export const btnSecondary =
  "w-full rounded-lg border border-[#E7EAF0] bg-white px-4 py-3 text-[14px] font-medium text-[#1B2430] transition-colors hover:bg-[#F8F9FB] disabled:opacity-50";

export default function Modal({
  onClose,
  label,
  children,
  width = "max-w-[460px]",
}: {
  onClose: () => void;
  label: string;
  children: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`no-scrollbar max-h-[calc(100vh-2rem)] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-xl ${width}`}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle?: string;
  onClose?: () => void;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-[18px] font-semibold tracking-tight text-[#1B2430]">{title}</h2>
        {subtitle && <p className="mt-1 text-[12px] text-[#8B93A1]">{subtitle}</p>}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-[#1B2430] hover:bg-[#F2F4F7]">
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  );
}

export function Steps({ current, total = 3 }: { current: number; total?: number }) {
  return (
    <div className="mb-5 flex gap-2" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1 flex-1 rounded-full ${i < current ? "bg-[#23406A]" : "bg-[#E7EAF0]"}`} />
      ))}
    </div>
  );
}

export function InfoRow({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 text-[12px]">
      <span className="text-[#8B93A1]">{label}</span>
      <span className={`text-right text-[#1B2430] ${strong ? "font-semibold" : "font-medium"}`}>{value}</span>
    </div>
  );
}

export function DetailsBox({ children }: { children: ReactNode }) {
  return <div className="space-y-3 rounded-xl bg-[#F6F7F9] p-4">{children}</div>;
}

export function Notice({
  icon = "shield",
  tone = "neutral",
  children,
}: {
  icon?: IconName;
  tone?: "neutral" | "warn" | "info" | "danger" | "success";
  children: ReactNode;
}) {
  const tones = {
    neutral: "bg-[#EEF0F4] text-[#3B4656]",
    warn: "bg-[#FEF4E2] text-[#B45309]",
    info: "bg-[#EAF1FB] text-[#23406A]",
    danger: "bg-[#FDECEC] text-[#B42318]",
    success: "bg-[#E7F6EC] text-[#027A48]",
  };
  return (
    <div className={`flex gap-2.5 rounded-lg px-3.5 py-3 text-[11px] leading-relaxed ${tones[tone]}`}>
      <Icon name={icon} size={14} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function AmountField({
  symbol,
  value,
  onChange,
  right,
  invalid,
}: {
  symbol: string;
  value: string;
  onChange: (raw: string) => void;
  right?: ReactNode;
  invalid?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl border bg-white px-4 py-3.5 focus-within:border-[#23406A] ${
        invalid ? "border-[#DC2626]" : "border-[#E7EAF0]"
      }`}
    >
      <span className="text-[20px] text-[#8B93A1]">{symbol}</span>
      <input
        inputMode="decimal"
        aria-label="Amount"
        placeholder="0.00"
        value={formatAmountInput(value)}
        onChange={(e) => onChange(cleanAmount(e.target.value))}
        className="min-w-0 flex-1 bg-transparent text-[20px] font-semibold text-[#1B2430] outline-none placeholder:text-[#C4C9D2]"
      />
      {right}
    </div>
  );
}

export function RadioCard({
  selected,
  onSelect,
  icon,
  title,
  sub,
  trailing,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: IconName;
  title: string;
  sub: string;
  trailing?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
        selected ? "border-transparent bg-[#EEF0F4]" : "border-[#E7EAF0] bg-white hover:bg-[#F8F9FB]"
      }`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#1B2430] shadow-[0_0_0_1px_#E7EAF0]">
        <Icon name={icon} size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium text-[#1B2430]">{title}</span>
        <span className="block text-[10px] text-[#8B93A1]">{sub}</span>
      </span>
      {trailing && <span className="text-[10px] text-[#8B93A1]">{trailing}</span>}
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
          selected ? "border-[#23406A]" : "border-[#D0D5DD]"
        }`}
      >
        {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#23406A]" />}
      </span>
    </button>
  );
}