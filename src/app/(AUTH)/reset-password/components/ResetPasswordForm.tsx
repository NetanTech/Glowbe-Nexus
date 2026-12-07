"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EyeIcon, EyeOffIcon } from "../../components/AuthIcons";
import { AuthApiError, authRequest, clearResetCode, readResetCode } from "@/src/lib/auth-api";

const RULES = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { label: "Upper and lower case letters", test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: "At least one number", test: (v: string) => /\d/.test(v) },
];

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [code] = useState(readResetCode);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [codeInvalid, setCodeInvalid] = useState(false);
  const [pending, setPending] = useState(false);

  const passed = RULES.map((rule) => rule.test(password));
  const startOver = `/forgot-password`;

  if (!email || !code) {
    return (
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">Link expired</h1>
        <p className="mt-2 text-[14px] text-muted">
          Your reset session has ended. Request a new code to set your password.
        </p>
        <Link href={startOver} className="btn-primary mt-8 block w-full rounded-xl px-4 py-3.5 text-center text-sm font-semibold">
          Request a new code
        </Link>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!passed.every(Boolean)) {
      setError("Your new password doesn't meet all the requirements yet.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    setError("");
    setPending(true);

    try {
      await authRequest("/api/auth/reset-password", { email, code, password });
      clearResetCode();
      router.push("/login?reset=success");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not reset password";
      setError(message);
      setCodeInvalid(err instanceof AuthApiError && /code/i.test(message));
      setPending(false);
    }
  }

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
        New password
      </h1>
      <p className="mt-2 text-[14px] text-muted">
        Set a new password for <span className="font-semibold text-foreground">{email}</span>
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">New password</span>
          <div className="relative">
            <input
              required
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-line bg-white px-4 py-3 pr-11 text-sm outline-none transition focus:border-brand"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-3 flex items-center text-muted"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </label>

        <ul className="space-y-1.5">
          {RULES.map((rule, i) => (
            <li
              key={rule.label}
              className={`flex items-center gap-2 text-[12px] ${passed[i] ? "text-[#16A34A]" : "text-muted"}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${passed[i] ? "bg-[#16A34A]" : "bg-[#D0D5DD]"}`}
                aria-hidden
              />
              {rule.label}
            </li>
          ))}
        </ul>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">
            Confirm password
          </span>
          <div className="relative">
            <input
              required
              name="confirm"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              type={showConfirm ? "text" : "password"}
              placeholder="Re-enter your password"
              className="w-full rounded-xl border border-line bg-white px-4 py-3 pr-11 text-sm outline-none transition focus:border-brand"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-3 flex items-center text-muted"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </label>

        {error ? (
          <p className="text-[13px] text-red-600">
            {error}{" "}
            {codeInvalid ? (
              <Link href={startOver} className="font-semibold underline">
                Request a new code
              </Link>
            ) : null}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="btn-primary mt-2 w-full rounded-xl px-4 py-3.5 text-sm font-semibold disabled:opacity-70"
        >
          {pending ? "Saving..." : "Reset password"}
        </button>
      </form>
    </div>
  );
}
