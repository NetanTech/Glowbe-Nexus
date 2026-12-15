"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon, GoogleIcon } from "../../components/AuthIcons";
import { authRequest, saveDevOtp } from "@/src/lib/auth-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";

export default function SignupForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function startGoogle() {
    window.location.href = `${API_URL}/api/auth/google?next=${encodeURIComponent("/verify-identity")}`;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "");
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    setError("");
    setPending(true);

    try {
      const result = await authRequest<{ emailDelivered?: boolean; devCode?: string }>(
        "/api/auth/register",
        { name, email, password },
      );
      saveDevOtp(result.data?.devCode || null);
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account");
      setPending(false);
    }
  }

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
        Create your account
      </h1>
      <p className="mt-2 text-[14px] text-muted">Enter your personal info to sign up</p>

      <button
        type="button"
        onClick={startGoogle}
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F3F4F6] px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-[#EBECEF]"
      >
        <GoogleIcon />
        Sign up with Google
      </button>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-[12px] font-medium uppercase tracking-wide text-muted">OR</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Name</span>
          <input
            required
            name="name"
            type="text"
            placeholder="Enter full name"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition focus:border-brand"
          />
        </label>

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
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Password</span>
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

        <p className="pt-1 text-[12px] leading-relaxed text-muted">
          By clicking continue, you agree to the{" "}
          <Link href="#terms" className="underline underline-offset-2">
            Terms of Use
          </Link>{" "}
          and{" "}
          <Link href="#privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>

        {error ? <p className="text-[13px] text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="btn-primary w-full rounded-xl px-4 py-3.5 text-sm font-semibold disabled:opacity-70"
        >
          {pending ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="mt-5 text-center text-[13px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#3B5BDB]">
          Login
        </Link>
      </p>
    </div>
  );
}
