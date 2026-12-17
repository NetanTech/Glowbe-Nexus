"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthApiError, fetchCurrentUser, readAccessToken } from "@/src/lib/auth-api";
import { submitIdentity } from "@/src/lib/wallet-api";

type Field = "country" | "bvn" | "dateOfBirth";

function formatBvn(digits: string) {
  return [digits.slice(0, 4), digits.slice(4, 7), digits.slice(7, 11)].filter(Boolean).join(" ");
}

function formatDob(digits: string) {
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join(" / ");
}

/** "14061992" -> "1992-06-14", or "" when the date is incomplete or impossible. */
function dobToIso(digits: string) {
  if (digits.length !== 8) return "";
  const [d, m, y] = [Number(digits.slice(0, 2)), Number(digits.slice(2, 4)), Number(digits.slice(4))];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return "";
  return `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
}

function isAdult(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1;
  return age >= 18;
}

function NigeriaFlag() {
  return (
    <span
      aria-hidden
      className="inline-block h-5 w-5 shrink-0 overflow-hidden rounded-full border border-black/5"
      style={{ background: "linear-gradient(90deg,#2E9B4F 0 33.3%,#fff 33.3% 66.6%,#2E9B4F 66.6% 100%)" }}
    />
  );
}

function ChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="pointer-events-none text-[#8B93A1]">
      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function IdentityForm() {
  const router = useRouter();
  const pickerRef = useRef<HTMLInputElement>(null);
  const [bvn, setBvn] = useState("");
  const [dob, setDob] = useState("");
  const [error, setError] = useState<{ field?: Field; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [today, setToday] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!readAccessToken()) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    fetchCurrentUser()
      .then((user) => {
        if (!cancelled && user?.identity_submitted_at) router.replace("/dashboard");
      })
      .catch(() => undefined);
    setToday(new Date().toISOString().slice(0, 10));
    return () => {
      cancelled = true;
    };
  }, [router]);

  const dobIso = dobToIso(dob);
  const canSubmit = bvn.length === 11 && Boolean(dobIso) && !pending;

  function openPicker() {
    const picker = pickerRef.current;
    if (!picker) return;
    if (typeof picker.showPicker === "function") picker.showPicker();
    else picker.click();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (bvn.length !== 11) {
      setError({ field: "bvn", message: "BVN must be 11 digits." });
      return;
    }
    if (!dobIso) {
      setError({ field: "dateOfBirth", message: "Enter a valid date as DD / MM / YYYY." });
      return;
    }
    if (!isAdult(dobIso)) {
      setError({ field: "dateOfBirth", message: "You must be at least 18 years old to open a wallet." });
      return;
    }

    setError(null);
    setPending(true);
    try {
      await submitIdentity({ country: "NG", bvn, dateOfBirth: dobIso });
      router.push("/verification-complete");
    } catch (err) {
      const field = err instanceof AuthApiError ? (err.payload.field as Field | undefined) : undefined;
      setError({ field, message: err instanceof Error ? err.message : "Could not set up your wallet" });
      setPending(false);
    }
  }

  const inputClass = (field: Field) =>
    `flex items-center gap-2 rounded-xl border bg-white px-4 py-3 transition focus-within:border-[#2A446B] ${
      error?.field === field ? "border-red-400" : "border-line"
    }`;

  return (
    <div>
      <h1 className="text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">Verify your identity</h1>
      <p className="mt-2 text-[14px] text-muted">To set up your wallet, kindly provide the info below</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Country of your ID</span>
          <span className={inputClass("country")}>
            <NigeriaFlag />
            <select
              defaultValue="NG"
              aria-label="Country of your ID"
              className="min-w-0 flex-1 appearance-none bg-transparent text-sm text-foreground outline-none"
            >
              <option value="NG">Nigeria</option>
            </select>
            <ChevronDown />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">BVN</span>
          <span className={inputClass("bvn")}>
            <input
              value={formatBvn(bvn)}
              onChange={(e) => setBvn(e.target.value.replace(/\D/g, "").slice(0, 11))}
              inputMode="numeric"
              autoComplete="off"
              placeholder="2221 334 4471"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-[#9AA3AF]"
            />
          </span>
          <span className="mt-1.5 block text-[12px] text-muted">
            11 digits. Dial *565*0# from your registered phone number if you don&apos;t know it.
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Date of birth</span>
          <span className={`relative ${inputClass("dateOfBirth")}`}>
            <input
              value={formatDob(dob)}
              onChange={(e) => setDob(e.target.value.replace(/\D/g, "").slice(0, 8))}
              inputMode="numeric"
              autoComplete="bday"
              placeholder="DD / MM / YYYY"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-[#9AA3AF]"
            />
            <button
              type="button"
              onClick={openPicker}
              aria-label="Pick date of birth"
              className="text-[#8B93A1] hover:text-foreground"
            >
              <CalendarIcon />
            </button>
            <input
              ref={pickerRef}
              type="date"
              tabIndex={-1}
              aria-hidden
              max={today}
              value={dobIso}
              onChange={(e) => {
                const [y, m, d] = e.target.value.split("-");
                if (y && m && d) setDob(`${d}${m}${y}`);
              }}
              className="pointer-events-none absolute bottom-0 right-4 h-0 w-0 opacity-0"
            />
          </span>
          <span className="mt-1.5 block text-[12px] text-muted">Must match the date on your BVN record.</span>
        </label>

        {error ? <p className="text-[13px] text-red-600">{error.message}</p> : null}

        <button
          type="submit"
          disabled={!canSubmit}
          className="btn-primary w-full rounded-xl px-4 py-3.5 text-sm font-semibold disabled:opacity-60"
        >
          {pending ? "Setting up your wallet..." : "Continue"}
        </button>
      </form>

      <p className="mt-5 text-center text-[13px] text-muted">
        <button
          type="button"
          onClick={() => router.push("/verification-complete")}
          className="font-medium text-[#3B5BDB]"
        >
          I&apos;ll do this later
        </button>
      </p>
    </div>
  );
}
