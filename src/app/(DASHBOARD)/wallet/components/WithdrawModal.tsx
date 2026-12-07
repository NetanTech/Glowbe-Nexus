"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  Flag,
  SYMBOL,
  downloadFile,
  formatMoney,
  makeReference,
  other,
  toNumber,
  watDateTime,
  type Currency,
} from "./wallet-utils";

type Step =
  | "hold"
  | "form"
  | "kyc"
  | "twofaChoose"
  | "twofaApp"
  | "twofaBackup"
  | "otp"
  | "done"
  | "cancelConfirm";

type TwoFaMethod = "app" | "sms";

const MIN: Record<Currency, number> = { NGN: 5000, USD: 20 };

type Payout = { id: string; title: string; sub: string; eta: string; short: string; icon: IconName };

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
const BACKUP_CODES = [
  "4K7P-29QX",
  "M3N8-1WLA",
  "9Z2C-H5KD",
  "Q8R4-T0VB",
  "6F1Y-P7JS",
  "B5D2-X9UM",
  "H0K3-L8NE",
  "W7A1-C4RG",
  "2S9M-V6PT",
  "E4J8-Y1QF",
];
const MANUAL_KEY = "JBSW Y3DP EHPK 3PXP";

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

function formatHold(ms: number) {
  const totalHours = Math.ceil(ms / (60 * 60 * 1000));
  if (totalHours >= 1) return `${totalHours} hour${totalHours === 1 ? "" : "s"}`;
  const mins = Math.max(1, Math.ceil(ms / 60_000));
  return `${mins} minute${mins === 1 ? "" : "s"}`;
}

export default function WithdrawModal() {
  const {
    currency: initial,
    wallets,
    kycVerified,
    completeKyc,
    twoFactorEnabled,
    enableTwoFactor,
    lastDepositAt,
    closeModal,
    startWithdrawal,
    cancelWithdrawal,
    withdrawHoldRemainingMs,
  } = useWallet();

  const [step, setStep] = useState<Step>("form");
  const [ccy, setCcy] = useState<Currency>(initial);
  const [raw, setRaw] = useState("");
  const [payoutId, setPayoutId] = useState(PAYOUTS[initial][0].id);
  const [country, setCountry] = useState("Nigeria");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [verifyCode, setVerifyCode] = useState<string[]>(Array(6).fill(""));
  const [twoFaMethod, setTwoFaMethod] = useState<TwoFaMethod>("app");
  const [reference, setReference] = useState("");
  const [requestedAt, setRequestedAt] = useState(() => new Date(0));
  const [holdMs, setHoldMs] = useState(0);

  useEffect(() => {
    setRequestedAt(new Date());
    const remaining = withdrawHoldRemainingMs();
    setHoldMs(remaining);
    if (remaining > 0) setStep("hold");
    // Initial hold check only. Interval effect below keeps it fresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once
  }, []);

  useEffect(() => {
    if (step !== "hold") return;
    const id = window.setInterval(() => setHoldMs(withdrawHoldRemainingMs()), 30_000);
    return () => window.clearInterval(id);
  }, [step, withdrawHoldRemainingMs]);

  const available = wallets[ccy].available;
  const amount = toNumber(raw);
  const payout = PAYOUTS[ccy].find((p) => p.id === payoutId) ?? PAYOUTS[ccy][0];
  const tooLow = raw !== "" && amount < MIN[ccy];
  const tooHigh = amount > available;
  const valid = amount >= MIN[ccy] && !tooHigh;
  const codeComplete = code.every(Boolean);
  const verifyComplete = verifyCode.every(Boolean);
  const fee = 0;

  const availableFrom = useMemo(() => {
    if (!lastDepositAt) return null;
    return new Date(lastDepositAt.getTime() + 24 * 60 * 60 * 1000);
  }, [lastDepositAt]);

  function switchWallet(c: Currency) {
    setCcy(c);
    setRaw("");
    setPayoutId(PAYOUTS[c][0].id);
  }

  function continueFromForm() {
    if (!kycVerified) {
      setStep("kyc");
      return;
    }
    if (!twoFactorEnabled) {
      setStep("twofaChoose");
      return;
    }
    setStep("otp");
  }

  function startKyc() {
    completeKyc();
    if (!twoFactorEnabled) {
      setStep("twofaChoose");
      return;
    }
    setStep("otp");
  }

  function confirm() {
    const ref = makeReference("WDR");
    setReference(ref);
    setRequestedAt(new Date());
    startWithdrawal({ currency: ccy, amount, reference: ref });
    setStep("done");
  }

  /* ---------- 24h hold ---------- */
  if (step === "hold") {
    return (
      <Modal label="Withdrawals temporarily paused" onClose={closeModal}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF4E2] text-[#B45309]">
            <Icon name="hourglass" size={24} />
          </span>
          <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">
            Withdrawals open in {formatHold(holdMs)}
          </h2>
          <p className="mt-2 max-w-[380px] text-[13px] text-[#8B93A1]">
            You added {formatMoney(2500, ccy === "NGN" ? "USD" : ccy)} to your wallet
            {lastDepositAt ? ` at ${watDateTime(lastDepositAt).split(", ").pop()}` : ""} today. To protect your
            account, withdrawals pause for 24 hours after a new deposit.
          </p>
        </div>

        <div className="mt-5">
          <DetailsBox>
            <InfoRow
              label="Last deposit"
              value={
                lastDepositAt
                  ? `${formatMoney(2500, "USD")} · ${watDateTime(lastDepositAt)}`
                  : "Recent deposit"
              }
            />
            <InfoRow
              label="Withdrawals available from"
              value={availableFrom ? watDateTime(availableFrom) : "After the hold ends"}
            />
          </DetailsBox>
        </div>

        <div className="mt-4">
          <Notice icon="info">
            You can still invest, buy courses and fund your wallet during this time.
          </Notice>
        </div>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={closeModal} className={btnSecondary}>
            Close
          </button>
          <button type="button" onClick={closeModal} className={btnPrimary}>
            Remind me
          </button>
        </div>
      </Modal>
    );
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

  /* ---------- 2FA choose ---------- */
  if (step === "twofaChoose") {
    return (
      <Modal label="Turn on two-factor authentication" onClose={closeModal} width="max-w-[480px]">
        <ModalHeader
          title="Turn on two-factor authentication"
          subtitle="Every withdrawal needs a one-time code, so only you can move money out. Setting it up takes about 2 minutes."
          onClose={closeModal}
        />

        <div className="space-y-2" role="radiogroup" aria-label="2FA method">
          <RadioCard
            selected={twoFaMethod === "app"}
            onSelect={() => setTwoFaMethod("app")}
            icon="shield"
            title="Authenticator app (Recommended)"
            sub="Google Authenticator or similar. Works offline."
          />
          <RadioCard
            selected={twoFaMethod === "sms"}
            onSelect={() => setTwoFaMethod("sms")}
            icon="chat"
            title="SMS code"
            sub="A 6-digit code to +234 803 *** 4471"
          />
        </div>

        <p className="mt-4 text-[11px] text-[#8B93A1]">
          Your withdrawal of {formatMoney(amount, ccy)} is saved and will continue after setup.
        </p>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={closeModal} className={btnSecondary}>
            Not now
          </button>
          <button
            type="button"
            onClick={() => setStep(twoFaMethod === "app" ? "twofaApp" : "otp")}
            className={btnPrimary}
          >
            Set up 2FA
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- authenticator app ---------- */
  if (step === "twofaApp") {
    return (
      <Modal label="Set up your authenticator app" onClose={closeModal} width="max-w-[480px]">
        <ModalHeader
          title="Set up your authenticator app"
          subtitle="Step 1 of 2 · Scan the QR code, then enter the 6-digit code from your app."
          onClose={closeModal}
        />

        <div className="flex flex-col items-center">
          <div className="rounded-xl border border-[#E7EAF0] bg-white p-3">
            {/* Demo QR placeholder */}
            <svg width="160" height="160" viewBox="0 0 160 160" aria-hidden>
              <rect width="160" height="160" fill="#fff" />
              <rect x="12" y="12" width="48" height="48" fill="#1B2430" />
              <rect x="20" y="20" width="32" height="32" fill="#fff" />
              <rect x="28" y="28" width="16" height="16" fill="#1B2430" />
              <rect x="100" y="12" width="48" height="48" fill="#1B2430" />
              <rect x="108" y="20" width="32" height="32" fill="#fff" />
              <rect x="116" y="28" width="16" height="16" fill="#1B2430" />
              <rect x="12" y="100" width="48" height="48" fill="#1B2430" />
              <rect x="20" y="108" width="32" height="32" fill="#fff" />
              <rect x="28" y="116" width="16" height="16" fill="#1B2430" />
              {[0, 1, 2, 3, 4, 5, 6].map((r) =>
                [0, 1, 2, 3, 4, 5, 6].map((c) =>
                  (r + c) % 3 === 0 ? (
                    <rect key={`${r}-${c}`} x={68 + c * 8} y={68 + r * 8} width="6" height="6" fill="#1B2430" />
                  ) : null,
                ),
              )}
            </svg>
          </div>
          <p className="mt-3 text-[11px] text-[#8B93A1]">Can&apos;t scan? Enter this key manually:</p>
          <p className="mt-1 font-mono text-[13px] font-semibold tracking-wide text-[#1B2430]">{MANUAL_KEY}</p>
        </div>

        <p className="mb-3 mt-5 text-[12px] text-[#1B2430]">Enter the 6-digit code from your app</p>
        <OtpInput value={verifyCode} onChange={setVerifyCode} />

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={() => setStep("twofaChoose")} className={btnSecondary}>
            Back
          </button>
          <button
            type="button"
            disabled={!verifyComplete}
            onClick={() => setStep("twofaBackup")}
            className={btnPrimary}
          >
            Verify &amp; continue
          </button>
        </div>
      </Modal>
    );
  }

  /* ---------- backup codes ---------- */
  if (step === "twofaBackup") {
    return (
      <Modal label="Save your backup codes" onClose={closeModal} width="max-w-[480px]">
        <ModalHeader
          title="Save your backup codes"
          subtitle="Step 2 of 2 · Use one if you lose your phone. Each code works once."
          onClose={closeModal}
        />

        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E7EAF0] bg-[#F6F7F9] p-4 font-mono text-[13px] text-[#1B2430]">
          {BACKUP_CODES.map((c) => (
            <span key={c} className="rounded-lg bg-white px-3 py-2 text-center tracking-wide">
              {c}
            </span>
          ))}
        </div>

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(BACKUP_CODES.join("\n"))}
            className={`${btnSecondary} flex items-center justify-center gap-2`}
          >
            <Icon name="copy" size={14} />
            Copy all
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile("glowbe-backup-codes.txt", BACKUP_CODES.join("\n"), "text/plain;charset=utf-8;")
            }
            className={`${btnSecondary} flex items-center justify-center gap-2`}
          >
            <Icon name="download" size={14} />
            Download .txt
          </button>
        </div>

        <div className="mt-4">
          <Notice icon="warn" tone="warn">
            Store these somewhere safe and private. We can&apos;t show them again, but you can generate new ones in
            Settings.
          </Notice>
        </div>

        <button
          type="button"
          onClick={() => {
            enableTwoFactor();
            setStep("otp");
          }}
          className={`${btnPrimary} mt-5`}
        >
          I&apos;ve saved my codes
        </button>
      </Modal>
    );
  }

  /* ---------- two-factor code ---------- */
  if (step === "otp") {
    return (
      <Modal label="Confirm it's you" onClose={closeModal} width="max-w-[440px]">
        <ModalHeader title="Confirm it's you" subtitle="For your security, every withdrawal needs a two-factor code." onClose={closeModal} />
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

  /* ---------- cancel confirm ---------- */
  if (step === "cancelConfirm") {
    return (
      <Modal label="Cancel this withdrawal?" onClose={() => setStep("done")}>
        <ModalHeader title="Cancel this withdrawal?" onClose={() => setStep("done")} />
        <p className="text-[13px] text-[#8B93A1]">Your request is still under review, so you can cancel it now.</p>

        <div className="mt-5">
          <DetailsBox>
            <InfoRow label="Amount" value={formatMoney(amount, ccy)} />
            <InfoRow label="Reference" value={reference} />
            <InfoRow label="Returns to" value={`Available ${ccy} balance, instantly`} />
          </DetailsBox>
        </div>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={() => setStep("done")} className={btnSecondary}>
            Keep request
          </button>
          <button
            type="button"
            onClick={() => {
              cancelWithdrawal({ currency: ccy, amount, reference });
              closeModal();
            }}
            className={btnPrimary}
          >
            Cancel withdrawal
          </button>
        </div>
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
          <button type="button" onClick={() => setStep("cancelConfirm")} className={btnSecondary}>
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
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#DC2626]">
          {tooHigh
            ? `You can withdraw up to ${formatMoney(available, ccy)}. Money locked in investments isn't included. To access it, give early-exit notice on the investment.`
            : `Minimum withdrawal is ${formatMoney(MIN[ccy], ccy)}.`}
        </p>
      )}

      <div className="mb-2 mt-5 flex items-center justify-between">
        <span className="text-[12px] font-medium text-[#1B2430]">Send to</span>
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
      <button type="button" className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#23406A] hover:underline">
        <Icon name="plusCircle" size={15} />
        Add a payout account
      </button>

      <div className="mt-4 space-y-2.5 rounded-xl border border-[#E7EAF0] p-4">
        <InfoRow label="Withdrawal fee" value={formatMoney(fee, ccy)} />
        <InfoRow
          strong
          label="You'll receive"
          value={tooHigh || !amount ? "-" : formatMoney(Math.max(amount - fee, 0), ccy)}
        />
        <InfoRow strong label="Review time" value="Within 24 hours" />
      </div>

      <div className="my-4">
        <Notice icon="info">
          The amount moves to Pending withdrawal as soon as you submit, so it can&apos;t be spent twice. Want to exit an
          investment early? Do that from the investment&apos;s page.
        </Notice>
      </div>

      <button type="button" disabled={!valid} onClick={continueFromForm} className={btnPrimary}>
        Continue
      </button>
    </Modal>
  );
}
