"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthApiError } from "@/src/lib/auth-api";
import { initializeFlutterwaveFunding, initializePaystackFunding } from "@/src/lib/wallet-api";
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
  convert,
  downloadFile,
  formatMoney,
  other,
  toNumber,
  watDateTime,
  watTime,
  type Currency,
} from "./wallet-utils";
import { getUsdNgnRate } from "@/src/lib/display-currency";

type Method = "paystack" | "flutterwave";
type Step =
  | "form"
  | "review"
  | "rateUpdated"
  | "confirming"
  | "failed"
  | "awaiting"
  | "success";

/** NGN and USD wallets fund via Paystack + Flutterwave into the Glowbe master account. */
const METHODS: { id: Method; title: string; sub: string; icon: IconName; provider: string }[] = [
  {
    id: "paystack",
    title: "Paystack",
    sub: "Debit card · Visa, Mastercard, Verve",
    icon: "card",
    provider: "Paystack",
  },
  {
    id: "flutterwave",
    title: "Flutterwave",
    sub: "Card or bank transfer · via Flutterwave",
    icon: "swap",
    provider: "Flutterwave",
  },
];

const QUICK: Record<Currency, number[]> = {
  NGN: [100000, 250000, 500000, 1000000],
  USD: [100, 500, 1000, 2500],
};

const MIN: Record<Currency, number> = { NGN: 1000, USD: 10 };
const RATE_LOCK_MS = 15 * 60_000;
const NEW_RATE = 1458.1;

export default function FundModal() {
  const router = useRouter();
  const { currency: initial, wallets, transactions, closeModal, refreshWallets } = useWallet();

  const [step, setStep] = useState<Step>("form");
  const [ccy, setCcy] = useState<Currency>(initial);
  const [raw, setRaw] = useState(String(QUICK[initial][2]));
  const [method, setMethod] = useState<Method>("paystack");
  const [reference, setReference] = useState("");
  const [lockedAt, setLockedAt] = useState(() => new Date(0));
  const [rate, setRate] = useState(getUsdNgnRate());
  const [ratesLive, setRatesLive] = useState(true);
  const [startedAt, setStartedAt] = useState(() => new Date(0));
  const [payPending, setPayPending] = useState(false);
  const [payError, setPayError] = useState("");

  useEffect(() => {
    const now = new Date();
    setLockedAt(now);
    setStartedAt(now);
  }, []);

  const amount = toNumber(raw);
  const provider = (METHODS.find((m) => m.id === method) ?? METHODS[0]).provider;
  const aboveMin = amount >= MIN[ccy];
  const canContinue = aboveMin && !payPending;
  const deposit = transactions.find((t) => t.reference === reference);
  const methodLabel = provider;
  const approxCcy = other(ccy);
  const useCachedRate = ccy === "USD" && !ratesLive;

  useEffect(() => {
    if (step === "confirming" && deposit?.status === "Success") setStep("success");
    if (step === "confirming" && deposit?.status === "Failed") setStep("failed");
  }, [step, deposit?.status]);

  useEffect(() => {
    if (step !== "review") return;
    const id = window.setTimeout(() => setRatesLive(false), 12_000);
    return () => window.clearTimeout(id);
  }, [step, lockedAt]);

  function switchWallet(c: Currency) {
    setCcy(c);
    setMethod("paystack");
    setRaw(String(QUICK[c][2]));
    setRatesLive(true);
    setPayError("");
  }

  function next() {
    setPayError("");
    setLockedAt(new Date());
    setRatesLive(true);
    setRate(getUsdNgnRate());
    setStep("review");
  }

  async function attemptPay() {
    const age = Date.now() - lockedAt.getTime();
    if (age > RATE_LOCK_MS || !ratesLive) {
      setStep("rateUpdated");
      return;
    }

    setPayPending(true);
    setPayError("");
    try {
      const init =
        method === "flutterwave"
          ? await initializeFlutterwaveFunding({ amount, currency: ccy })
          : await initializePaystackFunding({ amount, currency: ccy, channel: "card" });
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
    }
  }

  function continueWithNewRate() {
    setRate(NEW_RATE);
    setLockedAt(new Date());
    setRatesLive(true);
    void attemptPay();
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
          <button type="button" onClick={continueWithNewRate} className={btnPrimary} disabled={payPending}>
            {payPending ? "Redirecting…" : "Continue with new rate"}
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
          <InfoRow label="Method" value={methodLabel} />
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
          Payments settle to Glowbe&apos;s master account via {provider}. Your {ccy} wallet is credited after
          verification.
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
            <InfoRow label="Method" value={methodLabel} />
            <InfoRow label="Reference" value={reference} />
          </DetailsBox>
        </div>

        <div className="mt-4">
          <Notice icon="info" tone="info">
            Try another card, switch between Paystack and Flutterwave, or ask your bank to allow online payments.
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
      <Modal label="Still waiting for confirmation" onClose={closeModal}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF4E2] text-[#B45309]">
            <Icon name="hourglass" size={24} />
          </span>
          <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">Still waiting for confirmation</h2>
          <p className="mt-2 max-w-[380px] text-[13px] text-[#8B93A1]">
            We haven&apos;t received confirmation for your {formatMoney(amount, ccy)} payment yet. Bank transfers can
            occasionally take a few minutes.
          </p>
        </div>

        <div className="mt-5">
          <DetailsBox>
            <InfoRow label="Reference" value={reference} />
            <InfoRow label="Method" value={methodLabel} />
            <InfoRow label="Started" value={watDateTime(startedAt)} />
            <InfoRow
              label="Status"
              value={<span className="font-medium text-[#D97706]">Awaiting confirmation</span>}
            />
          </DetailsBox>
        </div>

        <div className="mt-4">
          <Notice icon="info" tone="warn">
            You don&apos;t need to pay again. We&apos;ll credit your wallet when {provider} confirms. If you were debited
            and nothing arrives within 24 hours, contact support with the reference above.
          </Notice>
        </div>

        <div className="mt-5 flex gap-3">
          <Link href="/support" className={`${btnSecondary} inline-flex items-center justify-center`}>
            Contact support
          </Link>
          <button
            type="button"
            onClick={() => {
              void refreshWallets();
              closeModal();
            }}
            className={btnPrimary}
          >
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
        subtitle="Add money to your NGN or USD wallet via Paystack or Flutterwave. Balances stay separate."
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
        invalid={raw !== "" && !aboveMin}
      />
      {raw !== "" && !aboveMin ? (
        <p className="mt-1.5 text-[11px] text-[#DC2626]">Minimum is {formatMoney(MIN[ccy], ccy)}.</p>
      ) : null}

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
        {METHODS.map((m) => (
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
        <Notice>
          Payments settle to Glowbe&apos;s master account. Your {ccy} wallet balance updates after Paystack or
          Flutterwave confirms.
        </Notice>
      </div>

      {payError ? <p className="mb-3 text-[13px] text-red-600">{payError}</p> : null}

      <button type="button" onClick={next} disabled={!canContinue} className={btnPrimary}>
        Continue
      </button>
    </Modal>
  );
}
