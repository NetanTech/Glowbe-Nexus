"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AuthApiError, verifyTwoFaCode } from "@/src/lib/auth-api";
import { fetchPayoutAccounts } from "@/src/lib/settings-api";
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
  | "twofaRequired"
  | "otp"
  | "done"
  | "cancelConfirm";

const MIN: Record<Currency, number> = { NGN: 5000, USD: 20 };

type Payout = { id: string; currency: Currency; title: string; sub: string; eta: string; short: string; icon: IconName };

const EMPTY_PAYOUT: Payout = {
  id: "",
  currency: "NGN",
  title: "No payout account",
  sub: "Add a payout account in Settings",
  eta: "Within 24 hours after approval",
  short: "No payout account",
  icon: "bank",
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
    lastDepositAt,
    closeModal,
    startWithdrawal,
    cancelWithdrawal,
    withdrawHoldRemainingMs,
  } = useWallet();

  const [step, setStep] = useState<Step>("form");
  const [ccy, setCcy] = useState<Currency>(initial);
  const [raw, setRaw] = useState("");
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [payoutId, setPayoutId] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [otpError, setOtpError] = useState("");
  const [otpPending, setOtpPending] = useState(false);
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

  useEffect(() => {
    let active = true;
    fetchPayoutAccounts()
      .then((data) => {
        if (!active) return;
        setPayouts(
          data.accounts.map((account) => ({
            id: account.id,
            currency: account.currency,
            title: account.label,
            sub: account.detail,
            eta: "Within 24 hours after approval",
            short: account.label,
            icon: account.kind === "paypal" ? "card" : "bank",
          })),
        );
      })
      .catch(() => {
        if (active) setPayouts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const available = wallets[ccy].available;
  const amount = toNumber(raw);
  const currencyPayouts = payouts.filter((item) => item.currency === ccy);
  const payout = currencyPayouts.find((p) => p.id === payoutId) ?? currencyPayouts[0] ?? EMPTY_PAYOUT;
  const tooLow = raw !== "" && amount < MIN[ccy];
  const tooHigh = amount > available;
  const valid = amount >= MIN[ccy] && !tooHigh && Boolean(payout.id);
  const codeComplete = code.every(Boolean);
  const fee = 0;

  const availableFrom = useMemo(() => {
    if (!lastDepositAt) return null;
    return new Date(lastDepositAt.getTime() + 24 * 60 * 60 * 1000);
  }, [lastDepositAt]);

  function switchWallet(c: Currency) {
    setCcy(c);
    setRaw("");
    setPayoutId("");
  }

  function continueFromForm() {
    if (!kycVerified) {
      setStep("kyc");
      return;
    }
    if (!twoFactorEnabled) {
      setStep("twofaRequired");
      return;
    }
    setStep("otp");
  }

  function startKyc() {
    completeKyc();
    if (!twoFactorEnabled) {
      setStep("twofaRequired");
      return;
    }
    setStep("otp");
  }

  async function confirm() {
    if (!codeComplete || otpPending) return;
    setOtpPending(true);
    setOtpError("");
    try {
      await verifyTwoFaCode(code.join(""));
      const ref = makeReference("WDR");
      setReference(ref);
      setRequestedAt(new Date());
      startWithdrawal({ currency: ccy, amount, reference: ref });
      setStep("done");
    } catch (err) {
      setOtpError(err instanceof AuthApiError ? err.message : "That code is incorrect. Try again.");
    } finally {
      setOtpPending(false);
    }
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

  /* ---------- 2FA required ---------- */
  if (step === "twofaRequired") {
    return (
      <Modal label="Turn on two-factor authentication" onClose={closeModal} width="max-w-[480px]">
        <ModalHeader
          title="Turn on two-factor authentication"
          subtitle="Every withdrawal needs a one-time code from your authenticator app. Set it up in Settings, then come back to finish this withdrawal."
          onClose={closeModal}
        />

        <Notice icon="shield">
          Use Google Authenticator or Authy. Setup takes about 2 minutes and works offline.
        </Notice>

        <div className="mt-5 flex gap-3">
          <button type="button" onClick={closeModal} className={btnSecondary}>
            Not now
          </button>
          <Link href="/settings?tab=security" onClick={closeModal} className={`${btnPrimary} inline-flex items-center justify-center`}>
            Open Settings
          </Link>
        </div>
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
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            setOtpError("");
          }}
        />
        {otpError ? <p className="mt-2 text-[12px] text-[#DC2626]">{otpError}</p> : null}

        <button
          type="button"
          onClick={confirm}
          disabled={!codeComplete || otpPending}
          className={`${btnPrimary} mt-4`}
        >
          {otpPending ? "Verifying…" : "Confirm withdrawal"}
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
        <Link href="/settings?tab=payout" className="text-[11px] font-medium text-[#23406A] hover:underline">
          Manage payout methods
        </Link>
      </div>
      <div className="space-y-2" role="radiogroup" aria-label="Payout account">
        {currencyPayouts.length === 0 ? (
          <p className="rounded-xl bg-[#F8F9FB] px-4 py-3 text-[12px] text-[#667085]">
            Add a {ccy} payout account before you can withdraw.
          </p>
        ) : (
          currencyPayouts.map((p) => (
            <RadioCard
              key={p.id}
              selected={payout.id === p.id}
              onSelect={() => setPayoutId(p.id)}
              icon={p.icon}
              title={p.title}
              sub={p.sub}
            />
          ))
        )}
      </div>
      <Link href="/settings?tab=payout" className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#23406A] hover:underline">
        <Icon name="plusCircle" size={15} />
        Add a payout account
      </Link>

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
