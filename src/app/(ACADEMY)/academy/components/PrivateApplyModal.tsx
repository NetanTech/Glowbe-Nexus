"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthApiError, getCachedUser, readAccessToken } from "@/src/lib/auth-api";
import { checkoutCoverage, FALLBACK_USD_NGN_RATE, walletAvailable } from "@/src/lib/checkout-pay";
import { applyPrivateMentorship, type MentorshipTier } from "@/src/lib/mentorship-api";
import { fetchCheckoutWallets, type ApiWallet } from "@/src/lib/wallet-api";

function formatMoney(amount: number, currency: "NGN" | "USD") {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

const LEVELS = ["Beginner", "Intermediate", "Advanced", "Professional"];
const CAPITAL = ["Under $1,000", "$1,000 - $5,000", "$5,000 - $25,000", "$25,000+"];

type Props = {
  tier: MentorshipTier;
  onClose: () => void;
};

export default function PrivateApplyModal({ tier, onClose }: Props) {
  const router = useRouter();
  const fee = tier.consultationFee ?? 50;
  const user = getCachedUser();
  const [wallets, setWallets] = useState<ApiWallet[] | null>(null);
  const [rate, setRate] = useState(FALLBACK_USD_NGN_RATE);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ reference: string; calendlyUrl: string } | null>(null);
  const [form, setForm] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone_number || "",
    professionalLevel: "",
    experience: "",
    capitalRange: "",
    goals: "",
    availability: "",
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (!readAccessToken()) {
      setWallets(null);
      return;
    }
    let cancelled = false;
    fetchCheckoutWallets()
      .then((data) => {
        if (cancelled) return;
        setWallets(data.wallets);
        setRate(data.usdNgnRate);
      })
      .catch(() => {
        if (!cancelled) setWallets(null);
      });
    return () => {
      cancelled = true;
    };
  }, [tier.currency]);

  const loggedIn = Boolean(readAccessToken());
  const coverage = wallets ? checkoutCoverage(fee, tier.currency, wallets, rate) : null;
  const shortfall = coverage && !coverage.canPay ? coverage.remaining : 0;

  function setField<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    if (!loggedIn) {
      router.push(`/login?next=${encodeURIComponent("/academy#mentorship")}`);
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = await applyPrivateMentorship(form);
      setDone({
        reference: result.application.reference,
        calendlyUrl: result.application.calendlyUrl,
      });
      setWallets(result.wallets);
    } catch (err) {
      setError(err instanceof AuthApiError || err instanceof Error ? err.message : "Application failed");
    } finally {
      setPending(false);
    }
  }

  const input =
    "w-full rounded-lg border border-[#E7EAF0] bg-white px-3 py-2.5 text-[13px] text-[#1B2430] outline-none placeholder:text-[#98A2B3] focus:border-[#23406A]";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1B2430]/45 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Private mentorship application"
        className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        {done ? (
          <>
            <h2 className="text-[18px] font-semibold text-[#1B2430]">Consultation fee paid</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#667085]">
              Book your call with Calendly. The {formatMoney(fee, tier.currency)} fee is non-refundable and
              separate from any private mentorship fee. Reference {done.reference}.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <a
                href={done.calendlyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white"
              >
                Open Calendly
              </a>
              <Link
                href="/purchases"
                className="inline-flex items-center justify-center rounded-lg border border-[#E7EAF0] px-4 py-2.5 text-[13px] font-medium text-[#1B2430]"
              >
                View purchase
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#8B93A1]">Private mentorship</p>
                <h2 className="mt-1 text-[18px] font-semibold text-[#1B2430]">Apply + consultation</h2>
                <p className="mt-1 text-[12px] text-[#667085]">
                  {formatMoney(fee, tier.currency)} non-refundable · then book via Calendly
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block text-[11px] font-medium text-[#667085]">
                Full name
                <input
                  className={`mt-1 ${input}`}
                  value={form.fullName}
                  onChange={(e) => setField("fullName", e.target.value)}
                />
              </label>
              <label className="block text-[11px] font-medium text-[#667085]">
                Email
                <input
                  type="email"
                  className={`mt-1 ${input}`}
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                />
              </label>
              <label className="block text-[11px] font-medium text-[#667085]">
                Phone
                <input
                  className={`mt-1 ${input}`}
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                />
              </label>
              <label className="block text-[11px] font-medium text-[#667085]">
                Level
                <select
                  className={`mt-1 ${input}`}
                  value={form.professionalLevel}
                  onChange={(e) => setField("professionalLevel", e.target.value)}
                >
                  <option value="">Select</option>
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-[11px] font-medium text-[#667085] sm:col-span-2">
                Experience
                <textarea
                  rows={2}
                  className={`mt-1 ${input}`}
                  value={form.experience}
                  onChange={(e) => setField("experience", e.target.value)}
                  placeholder="How long have you been trading or learning markets?"
                />
              </label>
              <label className="block text-[11px] font-medium text-[#667085]">
                Capital range
                <select
                  className={`mt-1 ${input}`}
                  value={form.capitalRange}
                  onChange={(e) => setField("capitalRange", e.target.value)}
                >
                  <option value="">Select</option>
                  {CAPITAL.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-[11px] font-medium text-[#667085]">
                Availability
                <input
                  className={`mt-1 ${input}`}
                  value={form.availability}
                  onChange={(e) => setField("availability", e.target.value)}
                  placeholder="e.g. Weekday evenings WAT"
                />
              </label>
              <label className="block text-[11px] font-medium text-[#667085] sm:col-span-2">
                Goals
                <textarea
                  rows={2}
                  className={`mt-1 ${input}`}
                  value={form.goals}
                  onChange={(e) => setField("goals", e.target.value)}
                  placeholder="What do you want from private mentorship?"
                />
              </label>
            </div>

            <div className="mt-4 rounded-xl bg-[#F8F9FB] px-4 py-3">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#667085]">Consultation fee</span>
                <span className="font-semibold text-[#1B2430]">{formatMoney(fee, tier.currency)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[13px]">
                <span className="text-[#667085]">NGN wallet</span>
                <span className="font-medium text-[#1B2430]">
                  {wallets == null ? (loggedIn ? "…" : "Sign in to see") : formatMoney(walletAvailable(wallets, "NGN"), "NGN")}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[13px]">
                <span className="text-[#667085]">USD wallet</span>
                <span className="font-medium text-[#1B2430]">
                  {wallets == null ? (loggedIn ? "…" : "Sign in to see") : formatMoney(walletAvailable(wallets, "USD"), "USD")}
                </span>
              </div>
            </div>

            {coverage?.canConvert ? (
              <p className="mt-3 text-[12px] leading-relaxed text-[#667085]">
                We will convert {formatMoney(coverage.convertAmount, coverage.other)} from your {coverage.other} wallet to pay this fee.
              </p>
            ) : null}

            {error ? <p className="mt-3 text-[12px] text-[#DC2626]">{error}</p> : null}

            <div className="mt-5 flex flex-col gap-2">
              {shortfall > 0 ? (
                <Link
                  href="/wallet"
                  className="inline-flex items-center justify-center rounded-lg border border-[#E7EAF0] px-4 py-2.5 text-[13px] font-medium text-[#1B2430]"
                >
                  Fund wallet ({formatMoney(shortfall, tier.currency)} short)
                </Link>
              ) : null}
              <button
                type="button"
                disabled={pending || (loggedIn && (wallets == null || shortfall > 0))}
                onClick={submit}
                className="rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white disabled:cursor-not-allowed disabled:bg-[#C3CAD5]"
              >
                {!loggedIn
                  ? "Sign in to apply"
                  : pending
                    ? "Paying…"
                    : `Pay ${formatMoney(fee, tier.currency)} and continue`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
