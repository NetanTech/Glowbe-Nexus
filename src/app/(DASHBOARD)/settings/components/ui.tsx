"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AuthApiError, verifyTwoFaCode } from "@/src/lib/auth-api";
import { SetIcon, type SetIconName } from "./icons";

export const btnPrimary =
  "rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354] disabled:cursor-not-allowed disabled:bg-[#C3CAD5]";
export const btnSecondary =
  "rounded-lg border border-[#E7EAF0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2430] transition-colors hover:bg-[#F8F9FB]";
export const btnSmall =
  "rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1B2430] transition-colors hover:bg-[#F8F9FB]";

export function Section({ title, description, children }: { title: string; description: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
      <div>
        <h2 className="text-[13px] font-semibold text-[#1B2430]">{title}</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-[#8B93A1]">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function IconBadge({ name, tone = "neutral" }: { name: SetIconName; tone?: "neutral" | "danger" | "warn" }) {
  const tones = {
    neutral: "bg-[#F2F4F7] text-[#475467]",
    danger: "bg-[#FDECEC] text-[#DC2626]",
    warn: "bg-[#FEF4E2] text-[#D97706]",
  };
  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
      <SetIcon name={name} size={16} />
    </span>
  );
}

export function Dialog({
  label,
  title,
  subtitle,
  icon,
  iconTone,
  onClose,
  children,
}: {
  label?: string;
  title: string;
  subtitle?: ReactNode;
  icon?: SetIconName;
  iconTone?: "neutral" | "danger" | "warn";
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#1B2430]/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label ?? title}
        className="my-auto w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            {icon && <IconBadge name={icon} tone={iconTone} />}
            <div className="min-w-0">
              <h2 className="text-[17px] font-semibold text-[#1B2430]">{title}</h2>
              {subtitle ? <p className="mt-1 text-[12px] leading-relaxed text-[#667085]">{subtitle}</p> : null}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-[#1B2430] hover:bg-[#F2F4F7]">
            <SetIcon name="close" size={18} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function Notice({ icon = "info", children, tone = "neutral" }: { icon?: SetIconName; children: ReactNode; tone?: "neutral" | "danger" }) {
  return (
    <p
      className={`flex gap-2.5 rounded-xl p-3.5 text-[11px] leading-relaxed ${
        tone === "danger" ? "bg-[#FEF1F1] text-[#B42318]" : "bg-[#F2F4F7] text-[#475467]"
      }`}
    >
      <SetIcon name={icon} size={14} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function FieldError({ children }: { children: ReactNode }) {
  return (
    <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#DC2626]">
      <SetIcon name="warning" size={13} />
      {children}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  locked,
  label,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  locked?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={locked}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        locked ? "cursor-not-allowed bg-[#98A2B3]" : checked ? "bg-[#23406A]" : "bg-[#E4E7EC]"
      }`}
    >
      <span
        className={`absolute h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-[18px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export function OtpInput({
  value,
  onChange,
  invalid,
  length = 6,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  length?: number;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const digits = value.replace(/\D/g, "").slice(0, length);

  function setAt(index: number, digit: string) {
    const chars = digits.padEnd(length, " ").split("");
    chars[index] = digit || " ";
    onChange(chars.join("").replace(/\D/g, "").slice(0, length));
  }

  return (
    <div className="flex gap-2" onPaste={(e) => {
      const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
      if (!pasted) return;
      e.preventDefault();
      onChange(pasted);
      refs.current[Math.min(pasted.length, length - 1)]?.focus();
    }}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digits[i] ?? ""}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, d);
            if (d) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
          }}
          className={`h-12 w-full min-w-0 rounded-lg border text-center text-[16px] font-medium text-[#1B2430] outline-none transition-colors focus:border-[#23406A] focus:bg-white ${
            invalid ? "border-[#F04438] bg-[#FEF1F1]" : digits[i] ? "border-[#23406A] bg-white" : "border-[#E7EAF0] bg-[#F2F4F7]"
          }`}
        />
      ))}
    </div>
  );
}

/** Two-factor confirmation used before sensitive changes (payout accounts, etc.). */
export function TwoFactorStep({
  onBack,
  onConfirm,
  confirmLabel = "Confirm",
  required = true,
}: {
  onBack: () => void;
  onConfirm: (code: string) => void | Promise<void>;
  confirmLabel?: string;
  required?: boolean;
}) {
  const [code, setCodeState] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit() {
    if (pending) return;
    if (required && code.length < 6) return;
    setPending(true);
    setError("");
    try {
      if (required) await verifyTwoFaCode(code);
      await onConfirm(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code is incorrect. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      {required ? (
        <>
          <p className="text-[12px] text-[#667085]">Enter the 6-digit code from your authenticator app (or a backup code).</p>
          <div className="mt-3">
            <OtpInput
              value={code}
              onChange={(v) => {
                setCodeState(v);
                setError("");
              }}
              invalid={!!error}
            />
          </div>
        </>
      ) : (
        <p className="text-[12px] text-[#667085]">Confirm this change to update your payout accounts.</p>
      )}
      {error && <FieldError>{error}</FieldError>}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onBack} className={btnSecondary}>
          Back
        </button>
        <button type="button" disabled={(required && code.length < 6) || pending} onClick={submit} className={btnPrimary}>
          {pending ? "Checking…" : confirmLabel}
        </button>
      </div>
    </div>
  );
}
