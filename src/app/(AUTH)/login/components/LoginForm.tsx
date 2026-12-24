"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EyeIcon, EyeOffIcon, GoogleIcon } from "../../components/AuthIcons";
import {
  AuthApiError,
  authRequest,
  saveDevOtp,
  saveSession,
  verifyTwoFaLogin,
} from "@/src/lib/auth-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [pre2faToken, setPre2faToken] = useState<string | null>(null);
  const [twoFaEmail, setTwoFaEmail] = useState("");
  const [twoFaCode, setTwoFaCode] = useState("");

  useEffect(() => {
    const googleError = searchParams.get("error");
    if (googleError) setError(googleError);

    if (searchParams.get("google2fa") === "1") {
      const token = searchParams.get("pre2faToken");
      const email = searchParams.get("email") || "";
      if (token) {
        setPre2faToken(token);
        setTwoFaEmail(email);
        setTwoFaCode("");
      }
    }
  }, [searchParams]);

  function startGoogle() {
    window.location.href = `${API_URL}/api/auth/google?next=${encodeURIComponent(safeNext(searchParams.get("next")))}`;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    setError("");
    setPending(true);

    try {
      const result = await authRequest<{
        accessToken?: string;
        refreshToken?: string;
        requires2fa?: boolean;
        pre2faToken?: string;
        email?: string;
      }>("/api/auth/login", { email, password });

      if (result.data?.requires2fa && result.data.pre2faToken) {
        setPre2faToken(result.data.pre2faToken);
        setTwoFaEmail(result.data.email || email);
        setTwoFaCode("");
        return;
      }

      if (result.data?.accessToken && result.data.refreshToken) {
        saveSession(result.data.accessToken, result.data.refreshToken);
      }
      router.push(safeNext(searchParams.get("next")));
    } catch (err) {
      if (
        err instanceof AuthApiError &&
        err.payload.data &&
        typeof err.payload.data === "object" &&
        "verification_required" in err.payload.data
      ) {
        const data = err.payload.data as { devCode?: string };
        saveDevOtp(data.devCode || null);
        router.push(`/verify-email?email=${encodeURIComponent(email)}`);
        return;
      }
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setPending(false);
    }
  }

  async function onVerify2fa(e: FormEvent) {
    e.preventDefault();
    if (!pre2faToken || twoFaCode.trim().length < 6) return;
    setError("");
    setPending(true);
    try {
      const result = await verifyTwoFaLogin(pre2faToken, twoFaCode.trim());
      if (result.data?.accessToken && result.data.refreshToken) {
        saveSession(result.data.accessToken, result.data.refreshToken);
      }
      router.push(safeNext(searchParams.get("next")));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify that code");
    } finally {
      setPending(false);
    }
  }

  if (pre2faToken) {
    return (
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
          Two-factor authentication
        </h1>
        <p className="mt-2 text-[14px] text-muted">
          Enter the 6-digit code from your authenticator app
          {twoFaEmail ? (
            <>
              {" "}
              for <span className="font-medium text-foreground">{twoFaEmail}</span>
            </>
          ) : null}
          .
        </p>

        <form onSubmit={onVerify2fa} className="mt-7 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-foreground">Authentication code</span>
            <input
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              value={twoFaCode}
              onChange={(e) => setTwoFaCode(e.target.value.replace(/[^\dA-Za-z-]/g, "").slice(0, 12))}
              placeholder="123456"
              className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm tracking-[0.2em] outline-none transition focus:border-brand"
            />
          </label>

          {error ? <p className="text-[13px] text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={pending || twoFaCode.trim().length < 6}
            className="btn-primary mt-2 w-full rounded-xl px-4 py-3.5 text-sm font-semibold disabled:opacity-70"
          >
            {pending ? "Verifying..." : "Verify and continue"}
          </button>

          <button
            type="button"
            onClick={() => {
              setPre2faToken(null);
              setTwoFaCode("");
              setError("");
            }}
            className="w-full rounded-xl px-4 py-3 text-sm font-medium text-muted hover:text-foreground"
          >
            Back to sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
        Welcome back
      </h1>
      <p className="mt-2 text-[14px] text-muted">Sign into your account</p>

      <button
        type="button"
        onClick={startGoogle}
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F3F4F6] px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-[#EBECEF]"
      >
        <GoogleIcon />
        Sign in with Google
      </button>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-[12px] font-medium uppercase tracking-wide text-muted">OR</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Email</span>
          <input
            required
            name="email"
            type="email"
            placeholder="name@example.com"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition focus:border-brand"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-foreground">Password</span>
            <Link href="/forgot-password" className="text-[13px] font-medium text-[#3B5BDB]">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              required
              name="password"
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

        {error ? <p className="text-[13px] text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="btn-primary mt-2 w-full rounded-xl px-4 py-3.5 text-sm font-semibold disabled:opacity-70"
        >
          {pending ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-5 text-center text-[13px] text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#3B5BDB]">
          Sign up
        </Link>
      </p>
    </div>
  );
}
