"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { clearSession } from "@/src/lib/auth-api";

const IDLE_MS = 25 * 60 * 1000;
const WARN_SECONDS = 60;

export default function SessionTimeout() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [seconds, setSeconds] = useState(WARN_SECONDS);
  const idleTimer = useRef<number | null>(null);
  const countdown = useRef<number | null>(null);

  useEffect(() => {
    if (searchParams.get("session") === "warn") {
      setSeconds(WARN_SECONDS);
      setOpen(true);
    }
  }, [searchParams, pathname]);

  const logout = useCallback(() => {
    clearSession();
    setOpen(false);
    router.push("/login");
  }, [router]);

  const stay = useCallback(() => {
    setOpen(false);
    setSeconds(WARN_SECONDS);
    if (countdown.current) window.clearInterval(countdown.current);
    countdown.current = null;
  }, []);

  const armIdle = useCallback(() => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      setSeconds(WARN_SECONDS);
      setOpen(true);
    }, IDLE_MS);
  }, []);

  useEffect(() => {
    const bump = () => {
      if (!open) armIdle();
    };
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    armIdle();
    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
      if (countdown.current) window.clearInterval(countdown.current);
    };
  }, [armIdle, open]);

  useEffect(() => {
    if (!open) return;
    countdown.current = window.setInterval(() => {
      setSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => {
      if (countdown.current) window.clearInterval(countdown.current);
    };
  }, [open]);

  useEffect(() => {
    if (!open || seconds > 0) return;
    if (countdown.current) window.clearInterval(countdown.current);
    countdown.current = null;
    logout();
  }, [open, seconds, logout]);

  if (!open) return null;

  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#101828]/50 p-4 backdrop-blur-[1px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Are you still there?"
        className="w-full max-w-[420px] rounded-[20px] bg-white px-8 pb-8 pt-9 text-center shadow-[0_20px_48px_rgba(16,24,40,0.18)]"
      >
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#23406A] text-white">
          <svg width="28" height="28" viewBox="0 0 16 16" fill="none" aria-hidden>
            <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M8 5v3.2l2 1.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </span>
        <h2 className="mt-5 text-[22px] font-semibold tracking-tight text-[#101828]">Are you still there?</h2>
        <p className="mx-auto mt-2.5 max-w-[320px] text-[14px] leading-6 text-[#667085]">
          You&apos;ve been inactive for a while. For your security, we&apos;ll sign you out in
        </p>
        <p className="mt-5 text-[40px] font-semibold leading-none tracking-tight text-[#101828]">
          {mm}:{ss}
        </p>
        <div className="mt-8 flex gap-3">
          <button
            type="button"
            onClick={logout}
            className="h-12 w-full rounded-xl border border-[#E7EAF0] bg-white text-[15px] font-semibold text-[#101828] hover:bg-[#F9FAFB]"
          >
            Sign out now
          </button>
          <button
            type="button"
            onClick={() => {
              stay();
              armIdle();
            }}
            className="h-12 w-full rounded-xl bg-[#23406A] text-[15px] font-semibold text-white hover:bg-[#1B3354]"
          >
            Stay signed in
          </button>
        </div>
      </div>
    </div>
  );
}
