"use client";

import { useEffect, useState } from "react";
import type { Currency } from "../../wallet/components/wallet-utils";
import { SetIcon } from "./icons";
import { Dialog, Notice, TwoFactorStep, btnPrimary, btnSecondary } from "./ui";

export type PayoutAccount = {
  id: string;
  currency: Currency;
  kind: "bank" | "paypal";
  label: string;
  detail: string;
  isDefault?: boolean;
  pendingWithdrawal?: { amount: string; reference: string; status: string };
};

const VERIFIED_NAME = "Isaac Adeyemi";

const NGN_BANKS = [
  "Access Bank",
  "First Bank of Nigeria",
  "Guaranty Trust Bank (GTBank)",
  "Kuda Microfinance Bank",
  "Moniepoint MFB",
  "OPay",
  "United Bank for Africa (UBA)",
  "Zenith Bank",
];

const shortBank = (name: string) => name.match(/\(([^)]+)\)/)?.[1] ?? name.replace(/ (Bank|Microfinance Bank|MFB).*$/, " Bank").trim();

const field =
  "mt-2 w-full rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] text-[#1B2430] outline-none placeholder:text-[#98A2B3] focus:border-[#23406A]";

type Lookup = { state: "idle" | "loading" | "matched" | "mismatch"; name?: string };

// Demo lookup. In production this calls Paystack / Flutterwave "resolve account".
function useNameLookup(accountNumber: string, bank: string) {
  const [lookup, setLookup] = useState<Lookup>({ state: "idle" });
  const ready = accountNumber.length === 10 && !!bank;

  useEffect(() => {
    if (!ready) return;
    const start = window.setTimeout(() => setLookup({ state: "loading" }), 0);
    const done = window.setTimeout(() => {
      const name = accountNumber.endsWith("999") ? "ADEYEMI VENTURES LTD" : VERIFIED_NAME.toUpperCase();
      setLookup({ state: name === VERIFIED_NAME.toUpperCase() ? "matched" : "mismatch", name });
    }, 700);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(done);
    };
  }, [accountNumber, bank, ready]);

  return ready ? lookup : { state: "idle" as const };
}

export default function AddPayoutModal({
  currency,
  onClose,
  onAdd,
}: {
  currency: Currency;
  onClose: () => void;
  onAdd: (account: Omit<PayoutAccount, "id">) => void;
}) {
  const [step, setStep] = useState<"details" | "confirm">("details");
  const [usdKind, setUsdKind] = useState<"bank" | "paypal">("bank");
  const [bank, setBank] = useState(currency === "NGN" ? NGN_BANKS[2] : "");
  const [accountNumber, setAccountNumber] = useState("");
  const [routing, setRouting] = useState("");
  const [accountType, setAccountType] = useState("Checking");
  const [holder, setHolder] = useState("");
  const [paypal, setPaypal] = useState("");

  const lookup = useNameLookup(currency === "NGN" ? accountNumber : "", bank);
  const holderMatches = holder.trim().toLowerCase() === VERIFIED_NAME.toLowerCase();

  const valid =
    currency === "NGN"
      ? lookup.state === "matched"
      : usdKind === "paypal"
        ? /^\S+@\S+\.\S+$/.test(paypal)
        : bank.trim().length > 1 && /^\d{9}$/.test(routing) && /^\d{4,17}$/.test(accountNumber) && holderMatches;

  function build(): Omit<PayoutAccount, "id"> {
    const last4 = accountNumber.slice(-4);
    if (currency === "NGN") {
      return { currency, kind: "bank", label: `${shortBank(bank)} · •••• ${last4}`, detail: `${VERIFIED_NAME} · added just now` };
    }
    if (usdKind === "paypal") {
      const [user, domain] = paypal.split("@");
      return {
        currency,
        kind: "paypal",
        label: `PayPal · ${user[0]}•••••${user.slice(-1)}@${domain}`,
        detail: `${VERIFIED_NAME} · added just now`,
      };
    }
    return {
      currency,
      kind: "bank",
      label: `${bank.trim()} · ${accountType} •••• ${last4}`,
      detail: `${VERIFIED_NAME} · ACH · added just now`,
    };
  }

  const title = currency === "NGN" ? "Add an NGN bank account" : "Add a USD payout account";
  const subtitle =
    step === "confirm"
      ? "Confirm this change with your two-factor code."
      : currency === "NGN"
        ? "You need a payout account in naira before you can withdraw from your NGN wallet."
        : "Withdrawals from your USD wallet are settled to this account in US dollars.";

  return (
    <Dialog title={title} subtitle={subtitle} icon="bank" onClose={onClose}>
      {step === "confirm" ? (
        <TwoFactorStep onBack={() => setStep("details")} onConfirm={() => onAdd(build())} confirmLabel="Add account" />
      ) : (
        <div className="space-y-4">
          {currency === "USD" && (
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F4F7] p-1 text-[12px]">
              {(["bank", "paypal"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setUsdKind(k)}
                  className={`rounded-md py-1.5 font-medium ${usdKind === k ? "bg-white text-[#1B2430] shadow-sm" : "text-[#667085]"}`}
                >
                  {k === "bank" ? "US bank account" : "PayPal"}
                </button>
              ))}
            </div>
          )}

          {currency === "NGN" && (
            <>
              <label className="block">
                <span className="text-[12px] font-medium text-[#1B2430]">Bank</span>
                <span className="relative flex items-center">
                  <select value={bank} onChange={(e) => setBank(e.target.value)} className={`${field} appearance-none pr-9`}>
                    {NGN_BANKS.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                  <SetIcon name="chevron" size={14} className="pointer-events-none absolute right-3 mt-2 text-[#667085]" />
                </span>
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#1B2430]">Account number</span>
                <input
                  value={accountNumber.replace(/(\d{4})(\d{3})?(\d{0,3})?/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" "))}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  inputMode="numeric"
                  placeholder="10-digit NUBAN"
                  className={field}
                />
              </label>

              {lookup.state === "loading" && (
                <p className="flex items-center gap-2 rounded-xl bg-[#F8F9FB] px-4 py-3 text-[12px] text-[#667085]">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#23406A] border-t-transparent" />
                  Checking account name...
                </p>
              )}
              {lookup.state === "matched" && (
                <div className="flex items-center gap-3 rounded-xl bg-[#E7F6EC] px-4 py-3">
                  <SetIcon name="checkCircle" size={16} className="text-[#16A34A]" />
                  <div>
                    <p className="text-[12px] font-semibold text-[#166534]">{lookup.name}</p>
                    <p className="text-[11px] text-[#15803D]">Matches your verified name</p>
                  </div>
                </div>
              )}
              {lookup.state === "mismatch" && (
                <Notice icon="warning" tone="danger">
                  {lookup.name} doesn&apos;t match {VERIFIED_NAME}. Use an account in your own name.
                </Notice>
              )}
            </>
          )}

          {currency === "USD" && usdKind === "bank" && (
            <>
              <label className="block">
                <span className="text-[12px] font-medium text-[#1B2430]">Bank name</span>
                <input value={bank} onChange={(e) => setBank(e.target.value)} placeholder="e.g. Chase Bank" className={field} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[12px] font-medium text-[#1B2430]">Routing number</span>
                  <input
                    value={routing}
                    onChange={(e) => setRouting(e.target.value.replace(/\D/g, "").slice(0, 9))}
                    inputMode="numeric"
                    placeholder="9 digits"
                    className={field}
                  />
                </label>
                <label className="block">
                  <span className="text-[12px] font-medium text-[#1B2430]">Account type</span>
                  <select value={accountType} onChange={(e) => setAccountType(e.target.value)} className={field}>
                    <option>Checking</option>
                    <option>Savings</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="text-[12px] font-medium text-[#1B2430]">Account number</span>
                <input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 17))}
                  inputMode="numeric"
                  className={field}
                />
              </label>
              <label className="block">
                <span className="text-[12px] font-medium text-[#1B2430]">Account holder name</span>
                <input value={holder} onChange={(e) => setHolder(e.target.value)} placeholder={VERIFIED_NAME} className={field} />
                {holder.trim() && !holderMatches && (
                  <span className="mt-1.5 block text-[11px] text-[#DC2626]">
                    This must match your verified name ({VERIFIED_NAME}).
                  </span>
                )}
              </label>
            </>
          )}

          {currency === "USD" && usdKind === "paypal" && (
            <label className="block">
              <span className="text-[12px] font-medium text-[#1B2430]">PayPal email</span>
              <input type="email" value={paypal} onChange={(e) => setPaypal(e.target.value.trim())} placeholder="you@example.com" className={field} />
              <span className="mt-1.5 block text-[11px] text-[#8B93A1]">The PayPal account must be in your own name.</span>
            </label>
          )}

          <Notice icon="lock">You&apos;ll confirm this change with a two-factor code.</Notice>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={onClose} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" disabled={!valid} onClick={() => setStep("confirm")} className={btnPrimary}>
              Continue
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
