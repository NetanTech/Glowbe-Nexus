"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthApiError, readAccessToken } from "@/src/lib/auth-api";
import { checkoutCoverage, FALLBACK_USD_NGN_RATE, walletAvailable } from "@/src/lib/checkout-pay";
import { subscribeMentorship, type MentorshipTier } from "@/src/lib/mentorship-api";
import { fetchCheckoutWallets, type ApiWallet } from "@/src/lib/wallet-api";

function formatMoney(amount: number, currency: "NGN" | "USD") {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

type Props = {
  tier: MentorshipTier;
  onClose: () => void;
};

export default function MentorshipCheckoutModal({ tier, onClose }: Props) {
  const router = useRouter();
  const price = tier.price ?? 0;
  const [wallets, setWallets] = useState<ApiWallet[] | null>(null);
  const [rate, setRate] = useState(FALLBACK_USD_NGN_RATE);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ reference: string; accessUrl: string; linkLabel: string } | null>(
    null,
  );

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
  const coverage = wallets ? checkoutCoverage(price, tier.currency, wallets, rate) : null;
  const shortfall = coverage && !coverage.canPay ? coverage.remaining : 0;

  async function subscribe() {
    if (!loggedIn) {
      router.push(`/login?next=${encodeURIComponent("/academy#mentorship")}`);
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = await subscribeMentorship(tier.id);
      setDone({
        reference: result.subscription.id,
        accessUrl: result.purchase.accessUrl,
        linkLabel: result.purchase.linkLabel,
      });
      setWallets(result.wallets);
    } catch (err) {
      setError(err instanceof AuthApiError || err instanceof Error ? err.message : "Subscribe failed");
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
        aria-label={`Subscribe to ${tier.name}`}
        className="w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-2xl"
      >
        {done ? (
          <>
            <h2 className="text-[18px] font-semibold text-[#1B2430]">You&apos;re in</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#667085]">
              {tier.name} is active. Open your community link from My Purchases. Reference {done.reference}.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {done.accessUrl ? (
                <a
                  href={done.accessUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-lg border border-[#E7EAF0] px-4 py-2.5 text-[13px] font-medium text-[#1B2430]"
                >
                  Open {done.linkLabel || "link"}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#E7EAF0] px-4 py-2.5 text-[13px] font-medium text-[#1B2430]"
                >
                  Close
                </button>
              )}
              <Link
                href="/purchases"
                className="inline-flex items-center justify-center rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white"
              >
                View purchase
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#8B93A1]">Mentorship</p>
                <h2 className="mt-1 text-[18px] font-semibold text-[#1B2430]">{tier.name}</h2>
                <p className="mt-1 text-[12px] text-[#667085]">Monthly · paid from your NGN or USD wallet</p>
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
                <span className="text-[#667085]">Price</span>
                <span className="font-semibold text-[#1B2430]">
                  {formatMoney(price, tier.currency)} / month
                </span>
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

            <p className="mt-3 text-[12px] leading-relaxed text-[#667085]">
              After payment you get the community invite in My Purchases.
              {coverage?.canConvert
                ? ` We will convert ${formatMoney(coverage.convertAmount, coverage.other)} from your ${coverage.other} wallet at ₦${rate.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} per $1.`
                : " If one wallet is short, we convert from the other wallet to complete the payment."}
            </p>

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
                onClick={subscribe}
                className="rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white disabled:cursor-not-allowed disabled:bg-[#C3CAD5]"
              >
                {!loggedIn
                  ? "Sign in to subscribe"
                  : pending
                    ? "Subscribing…"
                    : `Pay ${formatMoney(price, tier.currency)} from wallet`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
