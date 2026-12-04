"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
type Step = "form" | "review" | "transfer" | "confirming" | "success";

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

// Demo values. Load the user's dedicated account from your API.
const BANK = {
  bank: "Moniepoint MFB",
  display: "5012 846 391",
  number: "5012846391",
  name: "Glowbe Nexus / Isaac Adeyemi",
};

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
  const { currency: initial, wallets, transactions, closeModal, startDeposit } = useWallet();

  const [step, setStep] = useState<Step>("form");
  const [ccy, setCcy] = useState<Currency>(initial);
  const [raw, setRaw] = useState(String(QUICK[initial][2]));
  const [method, setMethod] = useState<Method>("card");
  const [reference, setReference] = useState("");
  const [lockedAt, setLockedAt] = useState(() => new Date());

  const amount = toNumber(raw);
  const methods = METHODS[ccy];
  const provider = (methods.find((m) => m.id === method) ?? methods[0]).provider;
  const aboveMin = amount >= MIN[ccy];
  const canContinue = method === "bank" || aboveMin;
  const deposit = transactions.find((t) => t.reference === reference);

  // Move to the success screen once the deposit is confirmed.
  useEffect(() => {
    if (step === "confirming" && deposit?.status === "Success") setStep("success");
  }, [step, deposit?.status]);

  function switchWallet(c: Currency) {
    setCcy(c);
    setMethod("card");
    setRaw(String(QUICK[c][2]));
  }

  function next() {
    if (method === "bank") {
      setStep("transfer");
      return;
    }
    setLockedAt(new Date());
    setStep("review");
  }

  function pay() {
    const ref = makeReference("DEP");
    setReference(ref);
    // TODO: ask your backend to create the payment session (Stripe, Paystack or
    // Flutterwave), then redirect or open the provider's checkout.
    startDeposit({ currency: ccy, amount, reference: ref });
    setStep("confirming");
  }

  const methodLabel = method === "card" ? `Card · Visa •••• 4821 (${provider})` : provider;
  const approxCcy = other(ccy);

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
    const details = `Bank: ${BANK.bank}\nAccount number: ${BANK.number}\nAccount name: ${BANK.name}`;
    try {
      if (navigator.share) await navigator.share({ title: "My Glowbe account", text: details });
      else await navigator.clipboard.writeText(details);
    } catch {
      /* cancelled */
    }
  }

  /* ---------- transfer ---------- */
  if (step === "transfer") {
    return (
      <Modal label="Transfer to your Glowbe account" onClose={closeModal}>
        <ModalHeader
          title="Transfer to your Glowbe account"
          subtitle="Send any amount from your bank app. This account is yours alone."
          onClose={closeModal}
        />
        <Steps current={2} />

        <div className="rounded-xl bg-[#2A4670] p-4 text-white">
          <p className="text-[10px] text-white/60">Bank</p>
          <p className="mt-1 text-[14px] font-semibold">{BANK.bank}</p>
          <hr className="my-3 border-white/15" />
          <p className="text-[10px] text-white/60">Account number</p>
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="text-[20px] font-semibold tracking-wide">{BANK.display}</p>
            <CopyButton text={BANK.number} />
          </div>
          <hr className="my-3 border-white/15" />
          <p className="text-[10px] text-white/60">Account name</p>
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="text-[14px] font-semibold">{BANK.name}</p>
            <CopyButton text={BANK.name} />
          </div>
        </div>

        <p className="mb-2.5 mt-5 text-[12px] font-semibold text-[#1B2430]">How it works</p>
        <ol className="space-y-2.5 text-[12px] text-[#1B2430]">
          {[
            "Copy the account number and open your bank app.",
            "Transfer any amount in naira. There's no fee from Glowbe Nexus.",
            "Your NGN wallet is credited as soon as Moniepoint confirms. We'll notify you.",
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
            Only send naira (NGN) to this account. Transfers from accounts not in your name may be returned.
          </Notice>
        </div>

        <div className="mt-4 flex gap-3">
          <button type="button" onClick={shareDetails} className={btnSecondary}>
            Share details
          </button>
          <button type="button" onClick={closeModal} className={btnPrimary}>
            I&apos;ve sent the money
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- review ---------- */
  if (step === "review") {
    const lockedUntil = new Date(lockedAt.getTime() + 15 * 60_000);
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
            <InfoRow label="Rate used" value={`1 USD = ${formatMoney(USD_NGN_RATE, "NGN")}`} />
            <InfoRow label="Rate time" value={watDateTime(lockedAt)} />
            <InfoRow label="Rate source" value="Mid-market · 0% spread" />
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-[#8B93A1]">
            The ≈ figure is for reference only. Your card is charged in {ccy}, and your bank may apply its own conversion.
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          <InfoRow label="Wallet" value={`${ccy} wallet`} />
          <InfoRow label="Method" value={methodLabel} />
          <InfoRow label="Fee" value={formatMoney(0, ccy)} />
        </div>
        <hr className="my-3 border-[#E7EAF0]" />
        <InfoRow strong label="Wallet credited" value={formatMoney(amount, ccy)} />

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={() => setStep("form")} className={btnSecondary}>
            Back
          </button>
          <button type="button" onClick={pay} className={btnPrimary}>
            Pay {formatMoney(amount, ccy)}
          </button>
        </div>
        <p className="mt-4 text-center text-[10px] text-[#8B93A1]">
          Payments are processed securely by {provider}. Glowbe Nexus never stores your full card details.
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
            <InfoRow label="Rate locked" value={`1 USD = ${formatMoney(USD_NGN_RATE, "NGN")} · ${watTime(lockedAt)}`} />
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