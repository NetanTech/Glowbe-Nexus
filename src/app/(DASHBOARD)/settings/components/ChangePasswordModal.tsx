"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AuthApiError, changePassword } from "@/src/lib/auth-api";
import { fetchSecurityProfile } from "@/src/lib/settings-api";
import { SetIcon } from "./icons";
import { Dialog, FieldError, btnPrimary, btnSecondary } from "./ui";

const RULES = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "Upper and lower case letters", test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: "At least one number", test: (v: string) => /\d/.test(v) },
  { label: "At least one symbol (e.g. ! @ #)", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

const STRENGTH = [
  { label: "weak", bar: "bg-[#F04438]", text: "text-[#DC2626]" },
  { label: "weak", bar: "bg-[#F04438]", text: "text-[#DC2626]" },
  { label: "fair", bar: "bg-[#F5A524]", text: "text-[#D97706]" },
  { label: "fair", bar: "bg-[#F5A524]", text: "text-[#D97706]" },
  { label: "strong", bar: "bg-[#12B76A]", text: "text-[#16A34A]" },
];

function PasswordField({
  label,
  value,
  onChange,
  error,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-[#1B2430]">{label}</span>
      <span
        className={`mt-2 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 focus-within:border-[#23406A] ${
          error ? "border-[#F04438] bg-[#FEF1F1]" : "border-[#E7EAF0] bg-white"
        }`}
      >
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          className="w-full bg-transparent text-[13px] text-[#1B2430] outline-none"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="shrink-0 text-[#667085] hover:text-[#1B2430]"
        >
          <SetIcon name={show ? "eyeOff" : "eye"} size={15} />
        </button>
      </span>
      {error && <FieldError>{error}</FieldError>}
    </label>
  );
}

export default function ChangePasswordModal({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [currentError, setCurrentError] = useState("");
  const [nextError, setNextError] = useState("");
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [hasPassword, setHasPassword] = useState(true);

  useEffect(() => {
    fetchSecurityProfile()
      .then((profile) => setHasPassword(profile.hasPassword))
      .catch(() => undefined);
  }, []);

  const passed = RULES.map((r) => r.test(next));
  const score = passed.filter(Boolean).length;
  const strength = STRENGTH[score];
  const mismatch = confirm.length > 0 && confirm !== next ? "Passwords don't match." : "";
  const canSubmit = current.length > 0 && score === RULES.length && confirm === next && !pending;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setPending(true);
    setCurrentError("");
    setNextError("");
    setFormError("");
    try {
      await changePassword(current, next);
      onChanged();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update your password.";
      const field = err instanceof AuthApiError ? err.payload.field : undefined;
      if (field === "currentPassword") setCurrentError(message);
      else if (field === "newPassword") setNextError(message);
      else if (err instanceof AuthApiError && err.status === 429) setFormError("Too many attempts. Try again in 15 minutes.");
      else setFormError(message);
      setPending(false);
    }
  }

  return (
    <Dialog
      title="Change password"
      subtitle="For your security, this signs you out on every other device."
      icon="key"
      onClose={onClose}
    >
      {!hasPassword ? (
        <div className="space-y-4">
          <p className="text-[13px] leading-relaxed text-[#475467]">
            This account doesn&apos;t have a password yet. Use Forgot password on the sign-in page to set one, then come back here to change it.
          </p>
          <button type="button" onClick={onClose} className={btnSecondary}>
            Close
          </button>
        </div>
      ) : (
      <form onSubmit={submit} className="space-y-4" noValidate>
        <PasswordField
          label="Current password"
          value={current}
          onChange={(v) => {
            setCurrent(v);
            setCurrentError("");
          }}
          error={currentError}
          autoComplete="current-password"
        />

        <div>
          <PasswordField
            label="New password"
            value={next}
            onChange={(v) => {
              setNext(v);
              setNextError("");
            }}
            error={nextError}
            autoComplete="new-password"
          />
          {next.length > 0 && (
            <>
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {RULES.map((_, i) => (
                  <span key={i} className={`h-1 rounded-full ${i < score ? strength.bar : "bg-[#F2F4F7]"}`} />
                ))}
              </div>
              <p className={`mt-1.5 text-[11px] font-medium ${strength.text}`}>Strength: {strength.label}</p>
            </>
          )}
          <ul className="mt-2 space-y-1.5">
            {RULES.map((rule, i) => (
              <li key={rule.label} className={`flex items-center gap-2 text-[11px] ${passed[i] ? "text-[#1B2430]" : "text-[#8B93A1]"}`}>
                {passed[i] ? (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#16A34A] text-white">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden>
                      <path d="m1.5 4.2 1.6 1.5 3.4-3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                  </span>
                ) : (
                  <span className="h-3.5 w-3.5 rounded-full border border-[#D0D5DD]" />
                )}
                {rule.label}
              </li>
            ))}
          </ul>
        </div>

        <PasswordField
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
          error={mismatch}
          autoComplete="new-password"
        />

        {formError && <FieldError>{formError}</FieldError>}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={!canSubmit} className={btnPrimary}>
            {pending ? "Updating..." : "Update password"}
          </button>
        </div>
      </form>
      )}
    </Dialog>
  );
}
