"use client";

import { useRef, useState } from "react";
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
import { Flag, SYMBOL, formatMoney, makeReference, other, toNumber, watDateTime, type Currency } from "./wallet-utils";

type Step = "form" | "kyc" | "otp" | "done";

const MIN: Record<Currency, number> = { NGN: 5000, USD: 20 };

type Payout = { id: string; title: string; sub: string; eta: string; short: string; icon: IconName };

// Demo values. Load the user's saved payout accounts from your API.
const PAYOUTS: Record<Currency, Payout[]> = {
  USD: [
    { id: "chase", title: "Chase Bank · Checking •••• 6620", sub: "Isaac Adeyemi · 1–2 business days after approval", eta: "1–2 business days after approval", short: "Chase Bank •••• 6620", icon: "bank" },
    { id: "paypal", title: "PayPal · i•••••i@gmail.com", sub: "Usually within 24 hours after approval", eta: "Usually within 24 hours after approval", short: "PayPal", icon: "card" },
  ],
  NGN: [
    { id: "gtb", title: "GTBank · Savings •••• 4410", sub: "Isaac Adeyemi · Within 24 hours after approval", eta: "Within 24 hours after approval", short: "GTBank •••• 4410", icon: "bank" },
  ],
};

const COUNTRIES = ["Nigeria", "Ghana", "Kenya", "South Africa", "United Kingdom", "United States"];

function OtpInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function setAt(i: number, d: string) {
    const next = value.slice();
    next[i] = d;
    onChange(next);
  }

  return (
    <div className="flex gap-2.5">
      {value.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={i === 0}
          aria-label={`Digit ${i + 1}`}
          maxLength={1}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, d);
            if (d && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (!text) return;
            e.preventDefault();
            onChange(Array.from({ length: 6 }, (_, k) => text[k] ?? ""));
            refs.current[Math.min(text.length, 5)]?.focus();
          }}
          className="h-12 min-w-0 flex-1 rounded-xl border border-transparent bg-[#EEF0F4] text-center text-[18px] font-semibold text-[#1B2430] outline-none focus:border-[#23406A] focus:bg-white"
        />
      ))}
    </div>
  );
}

export default function WithdrawModal() {
  const { currency: initial, wallets, kycVerified, completeKyc, closeModal, startWithdrawal, cancelWithdrawal } =
    useWallet();

  const [step, setStep] = useState<Step>("form");
  const [ccy, setCcy] = useState<Currency>(initial);
  const [raw, setRaw] = useState("");
  const [payoutId, setPayoutId] = useState(PAYOUTS[initial][0].id);
  const [country, setCountry] = useState("Nigeria");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [reference, setReference] = useState("");
  const [requestedAt, setRequestedAt] = useState(() => new Date());

  const available = wallets[ccy].available;
  const amount = toNumber(raw);
  const payout = PAYOUTS[ccy].find((p) => p.id === payoutId) ?? PAYOUTS[ccy][0];
  const tooLow = raw !== "" && amount < MIN[ccy];
  const tooHigh = amount > available;
  const valid = amount >= MIN[ccy] && !tooHigh;
  const codeComplete = code.every(Boolean);
  const fee = 0;

  function switchWallet(c: Currency) {
    setCcy(c);
    setRaw("");
    setPayoutId(PAYOUTS[c][0].id);
  }

  function startKyc() {
    // TODO: launch your Dojah verification widget here and only continue once your
    // backend confirms the result. This demo marks the user as verified straight away.
    completeKyc();
    setStep("otp");
  }

  function confirm() {
    // TODO: send the code to your backend and only continue if it verifies there.
    // This demo accepts any 6 digits.
    const ref = makeReference("WDR");
    setReference(ref);
    setRequestedAt(new Date());
    startWithdrawal({ currency: ccy, amount, reference: ref });
    setStep("done");
  }

  /* ---------- identity check ---------- */
  if (step === "kyc") {
    const items: { icon: IconName; title: string; sub: string }[] = [
      { icon: "id", title: "Your ID number", sub: "BVN or NIN for Nigeria · Passport or government ID for other countries" },
      { icon: "face", title: "A quick selfie", sub: "A short liveness check on your phone or webcam" },
      { icon: "checkCircle", title: "Get a decision", sub: "Most checks complete in minutes. We'll notify you either way." },
    ];

    return (
      <Modal label="Verify your identity" onClose={closeModal}>
        <div className="mb-4 flex items-start justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF0F4] text-[#1B2430]">
            <Icon name="shield" size={20} />
          </span>
          <button type="button" onClick={closeModal} aria-label="Close" className="rounded-lg p-1 hover:bg-[#F2F4F7]">
            <Icon name="close" size={18} />
          </button>
        </div>

        <h2 className="text-[20px] font-semibold tracking-tight text-[#1B2430]">Verify your identity to withdraw</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#8B93A1]">
          Withdrawals are only sent to verified account holders. You only need to do this once, and your funds stay safe
          in your wallet until you&apos;re done.
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EEF0F4] px-3 py-1 text-[10px] text-[#1B2430]">
          <Icon name="clock" size={11} />
          Takes about 3 minutes
        </span>

        <ul className="mt-5 space-y-4">
          {items.map((it) => (
            <li key={it.title} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#1B2430]">
                <Icon name={it.icon} size={16} />
              </span>
              <div>
                <p className="text-[13px] font-medium text-[#1B2430]">{it.title}</p>
                <p className="text-[10px] text-[#8B93A1]">{it.sub}</p>
              </div>
            </li>
          ))}
        </ul>

        <label className="mt-5 block">
          <span className="text-[12px] font-medium text-[#1B2430]">Country of your ID</span>
          <span className="relative mt-2 block">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#E7EAF0] bg-white px-4 py-3 text-[13px] text-[#1B2430] outline-none focus:border-[#23406A]"
            >
              {COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <Icon name="chevron" size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8B93A1]" />
          </span>
        </label>

        <div className="my-4 rounded-lg bg-[#EEF0F4] px-3.5 py-3">
          <p className="flex items-center gap-2 text-[12px] font-medium text-[#1B2430]">
            <Icon name="lock" size={13} />
            Who handles your data
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#3B4656]">
            Verification is processed by Dojah, our identity partner. Your ID documents and selfie stay with Dojah. Glowbe
            Nexus only keeps the verification result and reference.
          </p>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={closeModal} className={btnSecondary}>
            I&apos;ll do this later
          </button>
          <button type="button" onClick={startKyc} className={btnPrimary}>
            Start verification
          </button>
        </div>
        <p className="mt-4 text-center text-[10px] text-[#8B93A1]">
          Your withdrawal of {formatMoney(amount, ccy)} is saved. We&apos;ll bring you back to it once you&apos;re verified.
        </p>
      </Modal>
    );
  }

  /* ---------- two-factor code ---------- */
  if (step === "otp") {
    return (
      <Modal label="Confirm it's you" onClose={closeModal} width="max-w-[440px]">
        <ModalHeader title="Confirm it’s you" subtitle="For your security, every withdrawal needs a two-factor code." onClose={closeModal} />
        <Steps current={2} />

        <div className="flex items-center gap-3 rounded-xl bg-[#F6F7F9] p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1B2430]">
            <Icon name="arrowDown" size={15} />
          </span>
          <div>
            <p className="text-[13px] font-medium text-[#1B2430]">Withdraw {formatMoney(amount, ccy)}</p>
            <p className="text-[10px] text-[#8B93A1]">To {payout.short}</p>
          </div>
        </div>

        <p className="mb-3 mt-5 text-[12px] text-[#1B2430]">Enter the 6-digit code from your authenticator app</p>
        <OtpInput value={code} onChange={setCode} />

        <button type="button" onClick={confirm} disabled={!codeComplete} className={`${btnPrimary} mt-4`}>
          Confirm withdrawal
        </button>
      </Modal>
    );
  }

  /* ---------- requested ---------- */
  if (step === "done") {
    const timeline = [
      { title: "Requested", sub: watDateTime(requestedAt), state: "done" },
      { title: "Under review", sub: "Usually within 24 hours", state: "active" },
      { title: "Approved", sub: "We'll email you when approved", state: "todo" },
      { title: "Processing", sub: `Sent to ${payout.short}`, state: "todo" },
      { title: "Paid", sub: payout.eta, state: "todo" },
    ] as const;

    const dot = {
      done: "border-[#16A34A] bg-[#16A34A]",
      active: "border-[3px] border-[#F59E0B] bg-white",
      todo: "border-[#D0D5DD] bg-white",
    };

    return (
      <Modal label="Withdrawal requested" onClose={closeModal} width="max-w-[480px]">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF4E2] text-[#B45309]">
            <Icon name="hourglass" size={22} />
          </span>
          <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">Withdrawal requested</h2>
          <p className="mt-2 max-w-[380px] text-[13px] text-[#8B93A1]">
            We&apos;ve received your request for {formatMoney(amount, ccy)}. Our team reviews every withdrawal, usually
            within 24 hours.
          </p>
        </div>

        <ol className="mt-5 rounded-xl border border-[#E7EAF0] p-4">
          {timeline.map((t, i) => {
            const last = i === timeline.length - 1;
            return (
              <li key={t.title} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className={`mt-0.5 h-3 w-3 shrink-0 rounded-full border-2 ${dot[t.state]}`} />
                  {!last && <span className={`mt-1 w-px flex-1 ${t.state === "done" ? "bg-[#16A34A]" : "bg-[#E7EAF0]"}`} />}
                </div>
                <div className={last ? "" : "pb-3.5"}>
                  <p className="text-[12px] font-medium leading-4 text-[#1B2430]">{t.title}</p>
                  <p className="text-[10px] text-[#8B93A1]">{t.sub}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-4">
          <DetailsBox>
            <InfoRow label="Reference" value={reference} />
            <InfoRow label="Pending withdrawal" value={formatMoney(amount, ccy)} />
            <InfoRow label="Available balance" value={formatMoney(wallets[ccy].available, ccy)} />
          </DetailsBox>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => {
              cancelWithdrawal({ currency: ccy, amount, reference });
              closeModal();
            }}
            className={btnSecondary}
          >
            Cancel request
          </button>
          <button type="button" onClick={closeModal} className={btnPrimary}>
            Done
          </button>
        </div>
        <p className="mt-4 text-center text-[10px] text-[#8B93A1]">
          You can cancel while the request is under review. We&apos;ll notify you by email and in-app at every step.
        </p>
      </Modal>
    );
  }

  /* ---------- form ---------- */
  const otherCcy = other(ccy);

  return (
    <Modal label="Withdraw funds" onClose={closeModal}>
      <ModalHeader title="Withdraw funds" subtitle="Send money from your available balance to your payout account." onClose={closeModal} />
      <Steps current={1} />

      <div className="flex items-center justify-between rounded-xl bg-[#F6F7F9] p-3.5">
        <div className="flex items-center gap-3">
          <Flag currency={ccy} size={32} />
          <div>
            <p className="text-[10px] text-[#8B93A1]">Available in {ccy} wallet</p>
            <p className="text-[18px] font-semibold tracking-tight text-[#1B2430]">{formatMoney(available, ccy)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => switchWallet(otherCcy)}
          className="rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
        >
          Switch to {otherCcy}
        </button>
      </div>

      <div className="mb-2 mt-5 flex items-center justify-between">
        <span className="text-[12px] font-medium text-[#1B2430]">Amount</span>
        <span className="text-[10px] text-[#8B93A1]">Minimum {formatMoney(MIN[ccy], ccy)}</span>
      </div>
      <AmountField
        symbol={SYMBOL[ccy]}
        value={raw}
        onChange={setRaw}
        invalid={tooLow || tooHigh}
        right={
          <button
            type="button"
            onClick={() => setRaw(available.toFixed(2))}
            className="rounded-lg border border-[#E7EAF0] px-3 py-1.5 text-[11px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            Max
          </button>
        }
      />
      {(tooLow || tooHigh) && (
        <p className="mt-1.5 text-[11px] text-[#DC2626]">
          {tooHigh ? "That's more than your available balance." : `Minimum withdrawal is ${formatMoney(MIN[ccy], ccy)}.`}
        </p>
      )}

      <div className="mb-2 mt-5 flex items-center justify-between">
        <span className="text-[12px] font-medium text-[#1B2430]">Send to</span>
        {/* TODO: link to your payout methods page */}
        <button type="button" className="text-[11px] font-medium text-[#23406A] hover:underline">
          Manage payout methods
        </button>
      </div>
      <div className="space-y-2" role="radiogroup" aria-label="Payout account">
        {PAYOUTS[ccy].map((p) => (
          <RadioCard
            key={p.id}
            selected={payoutId === p.id}
            onSelect={() => setPayoutId(p.id)}
            icon={p.icon}
            title={p.title}
            sub={p.sub}
          />
        ))}
      </div>
      {/* TODO: open your add-payout-account flow */}
      <button type="button" className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#23406A] hover:underline">
        <Icon name="plusCircle" size={15} />
        Add a payout account
      </button>

      <div className="mt-4 space-y-2.5 rounded-xl border border-[#E7EAF0] p-4">
        <InfoRow label="Withdrawal fee" value={formatMoney(fee, ccy)} />
        <InfoRow strong label="You'll receive" value={formatMoney(Math.max(amount - fee, 0), ccy)} />
        <InfoRow strong label="Review time" value="Within 24 hours" />
      </div>

      <div className="my-4">
        <Notice icon="info">
          The amount moves to “Pending withdrawal” as soon as you submit, so it can’t be spent twice. Want to exit an
          investment early? Do that from the investment’s page.
        </Notice>
      </div>

      <button type="button" disabled={!valid} onClick={() => setStep(kycVerified ? "otp" : "kyc")} className={btnPrimary}>
        Continue
      </button>
    </Modal>
  );
}