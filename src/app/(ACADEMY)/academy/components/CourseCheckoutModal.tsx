"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthApiError, fetchCurrentUser, readAccessToken } from "@/src/lib/auth-api";
import { purchaseAcademyCourse, type AcademyCourse } from "@/src/lib/academy-api";
import { checkoutCoverage, FALLBACK_USD_NGN_RATE, walletAvailable } from "@/src/lib/checkout-pay";
import { fetchCheckoutWallets, type ApiWallet } from "@/src/lib/wallet-api";

function formatMoney(amount: number, currency: "NGN" | "USD") {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

type Props = {
  course: AcademyCourse;
  onClose: () => void;
  isRenewal?: boolean;
};

export default function CourseCheckoutModal({ course, onClose, isRenewal = false }: Props) {
  const router = useRouter();
  const [wallets, setWallets] = useState<ApiWallet[] | null>(null);
  const [rate, setRate] = useState(FALLBACK_USD_NGN_RATE);
  const [googleEmail, setGoogleEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [doneRef, setDoneRef] = useState("");

  const renewalMissing = isRenewal && !(course.renewalPrice != null && course.renewalPrice > 0);
  const price = isRenewal ? course.renewalPrice ?? 0 : course.price;
  const usdToNgn =
    course.price > 0 && course.priceNgn
      ? course.priceNgn / (course.priceUsd && course.priceUsd > 0 ? course.priceUsd : course.price)
      : rate;
  const priceUsd = isRenewal ? price : (course.priceUsd ?? price);
  const priceNgn = isRenewal
    ? Math.round(price * usdToNgn * 100) / 100
    : (course.priceNgn ??
      (course.currency === "NGN" ? course.price : Math.round(course.price * 1452.3 * 100) / 100));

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
    Promise.all([fetchCheckoutWallets(), fetchCurrentUser()])
      .then(([data, user]) => {
        if (cancelled) return;
        setWallets(data.wallets);
        setRate(data.usdNgnRate);
        if (user?.email) setGoogleEmail(user.email);
      })
      .catch(() => {
        if (!cancelled) setWallets(null);
      });
    return () => {
      cancelled = true;
    };
  }, [course.currency]);

  const loggedIn = Boolean(readAccessToken());
  const pricedInUsd = course.currency === "USD" && !renewalMissing;
  const charge = pricedInUsd ? price : 0;
  const coverage = wallets ? checkoutCoverage(charge, "USD", wallets, rate) : null;
  const shortfall = pricedInUsd && coverage && !coverage.canPay ? coverage.remaining : 0;

  async function buy() {
    if (!pricedInUsd) {
      setError("This course does not have a confirmed USD price yet.");
      return;
    }
    if (!loggedIn) {
      router.push(`/login?next=${encodeURIComponent("/academy")}`);
      return;
    }
    if (!googleEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(googleEmail.trim())) {
      setError("Enter the Google account email you use for YouTube");
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = await purchaseAcademyCourse(course.id, {
        googleEmail: googleEmail.trim(),
        isRenewal,
      });
      setDoneRef(result.purchase.reference);
      setWallets(result.wallets);
    } catch (err) {
      setError(err instanceof AuthApiError || err instanceof Error ? err.message : "Purchase failed");
    } finally {
      setPending(false);
    }
  }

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
        aria-label={`Buy ${course.title}`}
        className="w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-2xl"
      >
        {doneRef ? (
          <>
            <h2 className="text-[18px] font-semibold text-[#1B2430]">Payment received</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#667085]">
              Access is pending. Our team will add <strong>{googleEmail}</strong> to the private
              YouTube videos, then email you the playlist links. Track status in My Purchases.
              Reference {doneRef}.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E7EAF0] px-4 py-2.5 text-[13px] font-medium text-[#1B2430]"
              >
                Close
              </button>
              <Link
                href="/purchases"
                className="inline-flex items-center justify-center rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white"
              >
                My Purchases
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#8B93A1]">
                  {course.badge}
                </p>
                <h2 className="mt-1 text-[18px] font-semibold text-[#1B2430]">
                  {isRenewal ? `Renew ${course.title}` : course.title}
                </h2>
                <p className="mt-1 text-[12px] text-[#667085]">
                  {course.plan} · {course.level}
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

            <div className="mt-5 rounded-xl bg-[#F8F9FB] px-4 py-3">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#667085]">{isRenewal ? "Renewal price" : "Price"}</span>
                <span className="text-right font-semibold text-[#1B2430]">
                  {formatMoney(priceUsd, "USD")}
                  <span className="mt-0.5 block text-[11px] font-medium text-[#667085]">
                    ≈ {formatMoney(priceNgn, "NGN")}
                  </span>
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[13px]">
                <span className="text-[#667085]">NGN wallet</span>
                <span className="font-medium text-[#1B2430]">
                  {wallets == null
                    ? loggedIn
                      ? "…"
                      : "Sign in to see"
                    : formatMoney(walletAvailable(wallets, "NGN"), "NGN")}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[13px]">
                <span className="text-[#667085]">USD wallet</span>
                <span className="font-medium text-[#1B2430]">
                  {wallets == null
                    ? loggedIn
                      ? "…"
                      : "Sign in to see"
                    : formatMoney(walletAvailable(wallets, "USD"), "USD")}
                </span>
              </div>
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-[13px] font-medium text-[#1B2430]">
                Google email for course access
              </span>
              <input
                type="email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-[#E7EAF0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#23406A]"
              />
              <span className="mt-1.5 block text-[12px] leading-relaxed text-[#667085]">
                Must be the Google account you sign in to YouTube with. We invite that email to
                private course videos.
              </span>
            </label>

            <p className="mt-3 text-[12px] leading-relaxed text-[#667085]">
              {renewalMissing
                ? "A discounted renewal price has not been saved for this course yet."
                : pricedInUsd
                  ? coverage?.canConvert
                    ? `We will convert ${formatMoney(coverage.convertAmount, coverage.other)} from your ${coverage.other} wallet. A higher course unlocks every lower course for the same access period.`
                    : "Paid from your NGN or USD wallet. If one wallet is short, we convert from the other. A higher course unlocks every lower course for the same access period."
                  : "This course does not have a confirmed USD price yet, so checkout stays closed until an admin saves it."}
            </p>

            {error ? <p className="mt-3 text-[12px] text-[#DC2626]">{error}</p> : null}

            <div className="mt-5 flex flex-col gap-2">
              {shortfall > 0 ? (
                <Link
                  href="/wallet"
                  className="inline-flex items-center justify-center rounded-lg border border-[#E7EAF0] px-4 py-2.5 text-[13px] font-medium text-[#1B2430]"
                >
                  Fund wallet ({formatMoney(shortfall, "USD")} short)
                </Link>
              ) : null}
              <button
                type="button"
                disabled={!pricedInUsd || pending || (loggedIn && (wallets == null || shortfall > 0))}
                onClick={buy}
                className="rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white disabled:cursor-not-allowed disabled:bg-[#C3CAD5]"
              >
                {renewalMissing
                  ? "Renewal price not set"
                  : !pricedInUsd
                    ? "USD price not set"
                  : !loggedIn
                    ? "Sign in to buy"
                    : pending
                      ? "Purchasing…"
                      : `Buy with wallet: ${formatMoney(charge, "USD")}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
