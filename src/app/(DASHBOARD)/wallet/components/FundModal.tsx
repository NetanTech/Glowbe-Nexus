"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthApiError } from "@/src/lib/auth-api";
import {
  createMoniepointAccount,
  fetchMoniepointAccount,
  initializeFlutterwaveFunding,
  initializePaystackFunding,
  type MoniepointAccount,
} from "@/src/lib/wallet-api";
import Modal, {
  AmountField,
  DetailsBox,
  InfoRow,
  ModalHeader,
  Notice,
  RadioCard,
  Steps,
  btnPrimary,
  btnSecondary,
} from "./Modal";
import { Icon, type IconName } from "./icons";
import { useWallet } from "./WalletContext";
import {
  CURRENCIES,
  Flag,
  SYMBOL,
  USD_NGN_RATE,
  convert,
  downloadFile,
  formatMoney,
  makeReference,
  other,
  toNumber,
  watDateTime,
  watTime,
  type Currency,
} from "./wallet-utils";

type Method = "card" | "bank" | "flutterwave";
type Step =
  | "form"
  | "review"
  | "rateUpdated"
  | "transfer"
  | "confirming"
  | "failed"
  | "awaiting"
  | "success";

const METHODS: Record<Currency, { id: Method; title: string; sub: string; icon: IconName; provider: string }[]> = {
  NGN: [
    { id: "card", title: "Debit card", sub: "Visa, Mastercard, Verve · via Paystack", icon: "card", provider: "Paystack" },
    { id: "bank", title: "Bank transfer to your account", sub: "Your dedicated Moniepoint account · no fee", icon: "bank", provider: "Moniepoint" },
    { id: "flutterwave", title: "Flutterwave", sub: "Card or bank transfer · via Flutterwave", icon: "swap", provider: "Flutterwave" },
  ],
  USD: [
    { id: "card", title: "Debit or credit card", sub: "Visa, Mastercard · via Stripe", icon: "card", provider: "Stripe" },
  ],
};

const QUICK: Record<Currency, number[]> = {
  NGN: [100000, 250000, 500000, 1000000],
  USD: [100, 500, 1000, 2500],
};

const MIN: Record<Currency, number> = { NGN: 1000, USD: 10 };
const RATE_LOCK_MS = 15 * 60_000;
const NEW_RATE = 1458.1;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[11px] text-white hover:bg-white/25"
    >
      <Icon name={copied ? "check" : "copy"} size={12} />
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default function FundModal() {
  const router = useRouter();
  const { currency: initial, wallets, transactions, closeModal, startDeposit, refreshWallets } = useWallet();

  const [step, setStep] = useState<Step>("form");
  const [ccy, setCcy] = useState<Currency>(initial);
  const [raw, setRaw] = useState(String(QUICK[initial][2]));
  const [method, setMethod] = useState<Method>("card");
  const [reference, setReference] = useState("");
  const [lockedAt, setLockedAt] = useState(() => new Date(0));
  const [rate, setRate] = useState(USD_NGN_RATE);
  const [ratesLive, setRatesLive] = useState(true);
  const [startedAt, setStartedAt] = useState(() => new Date(0));
  const [payPending, setPayPending] = useState(false);
  const [payError, setPayError] = useState("");
  const [vaAccount, setVaAccount] = useState<MoniepointAccount | null>(null);
  const [vaLoading, setVaLoading] = useState(false);
  const [vaError, setVaError] = useState("");
  const [needsId, setNeedsId] = useState(false);
  const [bvn, setBvn] = useState("");

  useEffect(() => {
    const now = new Date();
    setLockedAt(now);
    setStartedAt(now);
  }, []);

  useEffect(() => {
    if (step !== "transfer") return;
    let cancelled = false;
    setVaLoading(true);
    setVaError("");
    setNeedsId(false);
    fetchMoniepointAccount()
      .then((account) => {
        if (cancelled) return;
        setVaAccount(account);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof AuthApiError && err.status === 404) {
          setNeedsId(true);
          setVaAccount(null);
          return;
        }
        setVaError(err instanceof Error ? err.message : "Could not load your Moniepoint account");
      })
      .finally(() => {
        if (!cancelled) setVaLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [step]);

  const amount = toNumber(raw);
  const methods = METHODS[ccy];
  const provider = (methods.find((m) => m.id === method) ?? methods[0]).provider;
  const aboveMin = amount >= MIN[ccy];
  const canContinue = method === "bank" || aboveMin;
  const deposit = transactions.find((t) => t.reference === reference);
  const methodLabel = method === "card" ? `Card · Visa •••• 4821 (${provider})` : provider;
  const approxCcy = other(ccy);
  // Demo: USD review uses a cached rate when live FX is unavailable.
  const useCachedRate = ccy === "USD" && !ratesLive;

  useEffect(() => {
    if (step === "confirming" && deposit?.status === "Success") setStep("success");
    if (step === "confirming" && deposit?.status === "Failed") setStep("failed");
  }, [step, deposit?.status]);

  // Demo: after 12s on review, treat the locked rate as expired.
  useEffect(() => {
    if (step !== "review") return;
    const id = window.setTimeout(() => setRatesLive(false), 12_000);
    return () => window.clearTimeout(id);
  }, [step, lockedAt]);

  function switchWallet(c: Currency) {
    setCcy(c);
    setMethod("card");
    setRaw(String(QUICK[c][2]));
    setRatesLive(true);
  }

  function next() {
    if (method === "bank") {
      setStep("transfer");
      return;
    }
    setLockedAt(new Date(Date.now() - (ccy === "USD" ? 40 * 60_000 : 0)));
    setRatesLive(ccy !== "USD");
    setRate(USD_NGN_RATE);
    setStep("review");
  }

  async function attemptPay() {
    const age = Date.now() - lockedAt.getTime();
    if (age > RATE_LOCK_MS || !ratesLive) {
      setStep("rateUpdated");
      return;
    }

    // PRD: NGN card funding via Paystack or Flutterwave. Credit only after webhook/verify.
    if (ccy === "NGN" && (method === "card" || method === "flutterwave")) {
      setPayPending(true);
      setPayError("");
      try {
        const init =
          method === "flutterwave"
            ? await initializeFlutterwaveFunding({ amount, currency: "NGN" })
            : await initializePaystackFunding({ amount, currency: "NGN", channel: "card" });
        setReference(init.reference);
        window.location.href = init.authorizationUrl;
        return;
      } catch (err) {
        setPayError(
          err instanceof AuthApiError || err instanceof Error
            ? err.message
            : method === "flutterwave"
              ? "Could not start Flutterwave"
              : "Could not start Paystack"
        );
        setPayPending(false);
        return;
      }
    }

    if (ccy === "USD") {
      setPayError("USD card funding (Stripe / PayPal) is next. NGN wallets stay separate.");
      return;
    }

    beginPayment("success");
  }

  function beginPayment(outcome: "success" | "failed" | "awaiting", existingRef?: string) {
    const ref = existingRef || reference || makeReference("DEP");
    setReference(ref);
    setStartedAt(new Date());
    // Demo: $13 / ₦13 simulates a declined card so the failed edge is reachable.
    const forceFail = amount === 13;
    const finalOutcome = forceFail ? "failed" : outcome;
    const creditAmount = amount > 0 ? amount : outcome === "awaiting" ? 500000 : amount;
    startDeposit({ currency: ccy, amount: creditAmount, reference: ref, outcome: finalOutcome });
    if (finalOutcome === "awaiting") {
      setStep("awaiting");
      return;
    }
    if (finalOutcome === "failed") {
      setStep("failed");
      return;
    }
    setStep("confirming");
  }

  function continueWithNewRate() {
    setRate(NEW_RATE);
    setLockedAt(new Date());
    setRatesLive(true);
    beginPayment("success");
  }

  function downloadReceipt() {
    downloadFile(
      `receipt-${reference}.txt`,
      [
        "Glowbe Nexus: deposit receipt",
        `Reference: ${reference}`,
        `Amount: ${formatMoney(amount, ccy)}`,
        `Wallet: ${ccy}`,
        `Method: ${methodLabel}`,
        `Date: ${watDateTime(new Date())}`,
      ].join("\n"),
    );
  }

  async function shareDetails() {
    if (!vaAccount) return;
    const details = `Bank: ${vaAccount.bankName}\nAccount number: ${vaAccount.accountNumber}\nAccount name: ${vaAccount.accountName}`;
    try {
      if (navigator.share) await navigator.share({ title: "My Glowbe account", text: details });
      else await navigator.clipboard.writeText(details);
    } catch {
      /* cancelled */
    }
  }

  async function createVirtualAccount() {
    if (bvn.replace(/\D/g, "").length !== 11) {
      setVaError("Enter a valid 11-digit BVN");
      return;
    }
    setVaLoading(true);
    setVaError("");
    try {
      const result = await createMoniepointAccount({ bvn: bvn.replace(/\D/g, "") });
      setVaAccount(result.account);
      setNeedsId(false);
    } catch (err) {
      setVaError(err instanceof Error ? err.message : "Could not create Moniepoint account");
    } finally {
      setVaLoading(false);
    }
  }

  /* ---------- transfer ---------- */
  if (step === "transfer") {
    return (
      <Modal label="Transfer to your Glowbe account" onClose={closeModal}>
        <ModalHeader
          title="Transfer to your Glowbe account"
          subtitle="Send any amount from your bank app. This Moniepoint account is yours alone and only credits your NGN wallet."
          onClose={closeModal}
        />
        <Steps current={2} />

        {vaLoading && !vaAccount ? (
          <div className="h-40 animate-pulse rounded-xl bg-[#F2F4F7]" />
        ) : needsId ? (
          <div>
            <Notice icon="info">
              First time setup: Moniepoint needs your BVN to issue a dedicated virtual account. We send it to Monnify only
              for account creation.
            </Notice>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[12px] font-medium text-[#1B2430]">BVN</span>
              <input
                inputMode="numeric"
                maxLength={11}
                value={bvn}
                onChange={(e) => setBvn(e.target.value.replace(/\D/g, "").slice(0, 11))}
                placeholder="11-digit BVN"
                className="w-full rounded-xl border border-[#E7EAF0] bg-[#F8F9FB] px-4 py-3 text-[14px] outline-none focus:border-[#23406A] focus:bg-white"
              />
            </label>
            {vaError ? <p className="mt-2 text-[12px] text-[#DC2626]">{vaError}</p> : null}
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setStep("form")} className={btnSecondary}>
                Back
              </button>
              <button type="button" disabled={vaLoading || bvn.length !== 11} onClick={createVirtualAccount} className={btnPrimary}>
                {vaLoading ? "Creating…" : "Create account"}
              </button>
            </div>
          </div>
        ) : vaAccount ? (
          <>
            <div className="rounded-xl bg-[#2A4670] p-4 text-white">
              <p className="text-[10px] text-white/60">Bank</p>
              <p className="mt-1 text-[14px] font-semibold">{vaAccount.bankName}</p>
              <hr className="my-3 border-white/15" />
              <p className="text-[10px] text-white/60">Account number</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-[20px] font-semibold tracking-wide">{vaAccount.displayNumber}</p>
                <CopyButton text={vaAccount.accountNumber} />
              </div>
              <hr className="my-3 border-white/15" />
              <p className="text-[10px] text-white/60">Account name</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-[14px] font-semibold">{vaAccount.accountName}</p>
                <CopyButton text={vaAccount.accountName} />
              </div>
            </div>

            <p className="mb-2.5 mt-5 text-[12px] font-semibold text-[#1B2430]">How it works</p>
            <ol className="space-y-2.5 text-[12px] text-[#1B2430]">
              {[
                "Copy the account number and open your bank app.",
                "Transfer any amount in naira. There's no fee from Glowbe Nexus.",
                "Your NGN wallet is credited only after Moniepoint confirms the transfer.",
              ].map((text, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF0F4] text-[10px]">
                    {i + 1}
                  </span>
                  {text}
                </li>
              ))}
            </ol>

            <div className="mt-4">
              <Notice icon="info" tone="warn">
                Only send naira (NGN) to this account. It never credits your USD wallet.
              </Notice>
            </div>

            <div className="mt-4 flex gap-3">
              <button type="button" onClick={shareDetails} className={btnSecondary}>
                Share details
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!(amount > 0)) setRaw("500000");
                  beginPayment("awaiting", makeReference("DEP"));
                  void refreshWallets();
                }}
                className={btnPrimary}
              >
                I&apos;ve sent the money
              </button>
            </div>
          </>
        ) : (
          <div>
            <Notice tone="danger" icon="warn">
              {vaError || "Could not load your dedicated Moniepoint account."}
            </Notice>
            <button type="button" onClick={() => setStep("form")} className={`${btnSecondary} mt-4 w-full`}>
              Back
            </button>
          </div>
        )}
      </Modal>
    );
  }

  /* ---------- rate updated ---------- */
  if (step === "rateUpdated") {
    return (
      <Modal label="The exchange rate has been updated" onClose={closeModal}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF4E2] text-[#B45309]">
            <Icon name="refresh" size={20} />
          </span>
          <h2 className="mt-4 text-[18px] font-semibold tracking-tight text-[#1B2430]">
            The exchange rate has been updated
          </h2>
          <p className="mt-2 text-[13px] text-[#8B93A1]">
            Your locked rate expired after 15 minutes. Review the new rate before you continue.
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E7EAF0] bg-[#F6F7F9] p-4 text-center">
            <p className="text-[11px] text-[#8B93A1]">Previous rate</p>
            <p className="mt-2 text-[15px] font-semibold text-[#1B2430]">1 USD = {formatMoney(rate, "NGN")}</p>
          </div>
          <div className="rounded-xl border border-[#23406A]/30 bg-[#EAF1FB] p-4 text-center">
            <p className="text-[11px] text-[#23406A]">New rate</p>
            <p className="mt-2 text-[15px] font-semibold text-[#1B2430]">1 USD = {formatMoney(NEW_RATE, "NGN")}</p>
          </div>
        </div>

        <div className="mt-4 space-y-2 text-[12px] text-[#475467]">
          <p>You&apos;ll be charged exactly {formatMoney(amount, ccy)} (unchanged).</p>
          <p>New rate time: {watDateTime(new Date())}.</p>
        </div>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={closeModal} className={btnSecondary}>
            Cancel
          </button>
          <button type="button" onClick={continueWithNewRate} className={btnPrimary}>
            Continue with new rate
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- review ---------- */
  if (step === "review") {
    const lockedUntil = new Date(lockedAt.getTime() + RATE_LOCK_MS);
    const displayRate = rate;
    return (
      <Modal label="Review payment" onClose={closeModal}>
        <ModalHeader title="Review payment" subtitle="Check the amount you'll be charged before you pay." onClose={closeModal} />
        <Steps current={2} />

        <div className="rounded-xl bg-[#F6F7F9] px-4 py-5 text-center">
          <p className="text-[12px] text-[#8B93A1]">You&apos;ll be charged exactly</p>
          <p className="mt-1 text-[28px] font-semibold tracking-tight text-[#1B2430]">{formatMoney(amount, ccy)}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] text-[#1B2430]">
            <Icon name="lock" size={11} />
            Settled in {ccy} via {provider}
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-[#E7EAF0] p-4">
          {useCachedRate ? (
            <>
              <Notice icon="warn" tone="info">
                Live rates are temporarily unavailable, so we&apos;re showing the most recent rate we have (from{" "}
                {watTime(lockedAt)}). Your payment isn&apos;t affected: you&apos;re charged exactly{" "}
                {formatMoney(amount, ccy)} in {ccy}.
              </Notice>
              <div className="mt-3 space-y-2.5">
                <InfoRow
                  label="Approx. in display currency"
                  value={formatMoney(convert(amount, ccy, approxCcy), approxCcy)}
                />
                <InfoRow label="Rate used" value={`1 USD = ${formatMoney(displayRate, "NGN")}`} />
                <InfoRow label="Rate time" value={watDateTime(lockedAt)} />
                <InfoRow label="Rate source" value="Last good rate · cached" />
              </div>
            </>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-[12px] font-semibold text-[#1B2430]">Exchange rate locked</p>
                <span className="rounded-full bg-[#E7F6EC] px-2.5 py-1 text-[10px] text-[#16A34A]">
                  Locked · refreshes {watTime(lockedUntil)}
                </span>
              </div>
              <div className="space-y-2.5">
                <InfoRow
                  label="Approx. in your display currency"
                  value={`≈ ${formatMoney(convert(amount, ccy, approxCcy), approxCcy)}`}
                />
                <InfoRow label="Rate used" value={`1 USD = ${formatMoney(displayRate, "NGN")}`} />
                <InfoRow label="Rate time" value={watDateTime(lockedAt)} />
                <InfoRow label="Rate source" value="Mid-market · 0% spread" />
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-[#8B93A1]">
                The ≈ figure is for reference only. Your card is charged in {ccy}, and your bank may apply its own
                conversion.
              </p>
            </>
          )}
        </div>

        <div className="mt-4 space-y-2.5">
          <InfoRow label="Wallet" value={`${ccy} wallet`} />
          <InfoRow label="Method" value={method === "card" ? `Card · Visa **** 4821` : methodLabel} />
          <InfoRow label="Fee" value={formatMoney(0, ccy)} />
        </div>
        <hr className="my-3 border-[#E7EAF0]" />
        <InfoRow strong label="Wallet credited" value={formatMoney(amount, ccy)} />

        {payError ? <p className="mt-4 text-[12px] text-[#DC2626]">{payError}</p> : null}

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={() => setStep("form")} className={btnSecondary} disabled={payPending}>
            Back
          </button>
          <button
            type="button"
            onClick={attemptPay}
            disabled={payPending}
            className={`${btnPrimary} flex items-center justify-center gap-2`}
          >
            <Icon name="lock" size={14} />
            {payPending ? "Redirecting…" : `Pay ${formatMoney(amount, ccy)}`}
          </button>
        </div>
        <p className="mt-4 text-center text-[10px] text-[#8B93A1]">
          Payments are processed securely by {provider}. Your {ccy} wallet is credited only after payment is verified.
        </p>
      </Modal>
    );
  }

  /* ---------- confirming ---------- */
  if (step === "confirming") {
    return (
      <Modal label="Confirming your payment" onClose={closeModal}>
        <div className="flex flex-col items-center text-center">
          <span className="h-14 w-14 animate-spin rounded-full border-[5px] border-[#E7EAF0] border-t-[#23406A]" />
          <h2 className="mt-5 text-[20px] font-semibold tracking-tight text-[#1B2430]">Confirming your payment</h2>
          <p className="mt-2 max-w-[340px] text-[13px] text-[#8B93A1]">
            We&apos;re waiting for {provider} to confirm your {formatMoney(amount, ccy)} payment. This usually takes a few
            seconds. You can close this window.
          </p>
        </div>

        <div className="mt-5">
          <DetailsBox>
            <InfoRow label="Reference" value={reference} />
            <InfoRow label="Amount" value={formatMoney(amount, ccy)} />
            <InfoRow
              label="Status"
              value={<span className="rounded-full bg-[#FEF8D8] px-3 py-1 text-[11px] text-[#CA8A04]">Pending</span>}
            />
          </DetailsBox>
        </div>

        <div className="my-4">
          <Notice>
            Your wallet is credited only after we receive a verified confirmation from the payment provider, never from
            the browser redirect.
          </Notice>
        </div>

        <button type="button" onClick={closeModal} className={btnSecondary}>
          Back to wallet
        </button>
      </Modal>
    );
  }

  /* ---------- payment failed ---------- */
  if (step === "failed") {
    return (
      <Modal label="Payment didn't go through" onClose={closeModal}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDECEC] text-[#DC2626]">
            <Icon name="xCircle" size={28} />
          </span>
          <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">Payment didn&apos;t go through</h2>
          <p className="mt-2 max-w-[360px] text-[13px] text-[#8B93A1]">
            Your bank declined the card payment. You have not been charged and your wallet hasn&apos;t changed.
          </p>
        </div>

        <div className="mt-5">
          <DetailsBox>
            <InfoRow label="Amount" value={formatMoney(amount, ccy)} />
            <InfoRow label="Card" value="Visa •••• 4821" />
            <InfoRow label="Reason" value="Declined by your bank (insufficient funds)" />
            <InfoRow label="Reference" value={reference} />
          </DetailsBox>
        </div>

        <div className="mt-4">
          <Notice icon="info" tone="info">
            Try another card, use PayPal, or ask your bank to allow international online payments.
          </Notice>
        </div>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={() => setStep("form")} className={btnSecondary}>
            Change method
          </button>
          <button
            type="button"
            onClick={() => {
              setReference("");
              setRatesLive(true);
              setLockedAt(new Date());
              setStep("review");
            }}
            className={btnPrimary}
          >
            Try again
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- awaiting bank ---------- */
  if (step === "awaiting") {
    return (
      <Modal label="Still waiting for your bank" onClose={closeModal}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF4E2] text-[#B45309]">
            <Icon name="hourglass" size={24} />
          </span>
          <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">Still waiting for your bank</h2>
          <p className="mt-2 max-w-[380px] text-[13px] text-[#8B93A1]">
            We haven&apos;t received confirmation for your {formatMoney(amount || 500000, ccy)} transfer yet. Bank
            transfers can occasionally take up to 30 minutes.
          </p>
        </div>

        <div className="mt-5">
          <DetailsBox>
            <InfoRow label="Reference" value={reference} />
            <InfoRow
              label="Sent to"
              value={vaAccount ? `${vaAccount.bankName} · ${vaAccount.displayNumber}` : "Your Moniepoint account"}
            />
            <InfoRow label="Started" value={watDateTime(startedAt)} />
            <InfoRow
              label="Status"
              value={<span className="font-medium text-[#D97706]">Awaiting bank confirmation</span>}
            />
          </DetailsBox>
        </div>

        <div className="mt-4">
          <Notice icon="info" tone="warn">
            You don&apos;t need to send the money again. We&apos;ll credit your wallet and notify you the moment your bank
            confirms. If you were debited and nothing arrives within 24 hours, contact support with the reference above.
          </Notice>
        </div>

        <div className="mt-5 flex gap-3">
          <Link href="/support" className={`${btnSecondary} inline-flex items-center justify-center`}>
            Contact support
          </Link>
          <button type="button" onClick={closeModal} className={btnPrimary}>
            Back to wallet
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- success ---------- */
  if (step === "success") {
    return (
      <Modal label="Wallet funded" onClose={closeModal}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E7F6EC] text-[#16A34A]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#16A34A] text-white">
              <Icon name="check" size={16} />
            </span>
          </span>
          <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">Wallet funded</h2>
          <p className="mt-2 text-[13px] text-[#8B93A1]">
            {formatMoney(amount, ccy)} has been added to your {ccy} wallet.
          </p>
        </div>

        <div className="mt-5">
          <DetailsBox>
            <InfoRow label="Reference" value={reference} />
            <InfoRow label="Method" value={methodLabel} />
            <InfoRow label="Rate locked" value={`1 USD = ${formatMoney(rate, "NGN")} · ${watTime(lockedAt)}`} />
            <InfoRow label="New available balance" value={formatMoney(wallets[ccy].available, ccy)} />
          </DetailsBox>
        </div>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={downloadReceipt} className={`${btnSecondary} flex items-center justify-center gap-2`}>
            <Icon name="download" size={14} />
            Download receipt
          </button>
          <button
            type="button"
            onClick={() => {
              closeModal();
              router.push("/investments");
            }}
            className={btnPrimary}
          >
            Start investing
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- form ---------- */
  return (
    <Modal label="Fund your wallet" onClose={closeModal}>
      <ModalHeader
        title="Fund your wallet"
        subtitle="Add money to your NGN or USD wallet. Balances are kept separate."
        onClose={closeModal}
      />
      <Steps current={1} />

      <div className="mb-5 flex rounded-xl bg-[#F6F7F9] p-1" role="tablist" aria-label="Wallet">
        {CURRENCIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={ccy === c}
            onClick={() => switchWallet(c)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-[13px] transition-colors ${
              ccy === c ? "bg-white font-medium text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
            }`}
          >
            <Flag currency={c} size={18} />
            {c} wallet
          </button>
        ))}
      </div>

      <div className="mb-2 flex items-center justify-between">
        <span className="text-[12px] font-medium text-[#1B2430]">Amount</span>
        <span className="text-[10px] text-[#8B93A1]">Balance: {formatMoney(wallets[ccy].available, ccy)}</span>
      </div>
      <AmountField
        symbol={SYMBOL[ccy]}
        value={raw}
        onChange={setRaw}
        invalid={method !== "bank" && raw !== "" && !aboveMin}
      />
      {method !== "bank" && raw !== "" && !aboveMin && (
        <p className="mt-1.5 text-[11px] text-[#DC2626]">Minimum is {formatMoney(MIN[ccy], ccy)}.</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK[ccy].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setRaw(String(v))}
            className={`rounded-full px-3 py-1.5 text-[11px] transition-colors ${
              amount === v ? "bg-[#23406A] text-white" : "bg-[#EEF0F4] text-[#1B2430] hover:bg-[#E2E6EC]"
            }`}
          >
            {formatMoney(v, ccy).replace(/\.00$/, "")}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-5 text-[12px] font-medium text-[#1B2430]">Payment method</p>
      <div className="space-y-2" role="radiogroup" aria-label="Payment method">
        {methods.map((m) => (
          <RadioCard
            key={m.id}
            selected={method === m.id}
            onSelect={() => setMethod(m.id)}
            icon={m.icon}
            title={m.title}
            sub={m.sub}
            trailing="Instant"
          />
        ))}
      </div>

      <div className="my-4">
        <Notice>Your wallet is credited only after the payment provider confirms the payment, usually within seconds.</Notice>
      </div>

      <button type="button" onClick={next} disabled={!canContinue} className={btnPrimary}>
        Continue
      </button>
    </Modal>
  );
}
