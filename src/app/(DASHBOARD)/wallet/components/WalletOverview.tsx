"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "./icons";
import { useWallet } from "./WalletContext";
import FundModal from "./FundModal";
import WithdrawModal from "./WithdrawModal";
import { CURRENCIES, Flag, convert, formatMoney, other, watDateTime, type Currency } from "./wallet-utils";

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="8" cy="8" r="1.8" stroke="currentColor" strokeWidth="1.2" />
      {off && <path d="M2.5 13.5 13.5 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />}
    </svg>
  );
}

function BalanceCard({
  label,
  value,
  currency,
  actions,
  footer,
}: {
  label: string;
  value: number;
  currency: Currency;
  actions?: ReactNode;
  footer: ReactNode;
}) {
  const [hidden, setHidden] = useState(false);
  const alt = other(currency);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-[#E7EAF0] bg-white">
      <div className="flex-1 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[12px] text-[#6B7280]">
            <Flag currency={currency} />
            {label}
          </div>
          <button
            type="button"
            onClick={() => setHidden((v) => !v)}
            aria-label={hidden ? "Show balance" : "Hide balance"}
            className="text-[#8B93A1] hover:text-[#1B2430]"
          >
            <EyeIcon off={hidden} />
          </button>
        </div>

        <p className="mt-6 text-[24px] font-semibold tracking-tight text-[#1B2430]">
          {hidden ? "••••••" : formatMoney(value, currency)}
        </p>
        <p className="mt-1 text-[12px] text-[#8B93A1]">
          {hidden ? "••••" : `≈ ${formatMoney(convert(value, currency, alt), alt)}`}
        </p>

        {actions}
      </div>

      <div className="flex items-center justify-between border-t border-[#E7EAF0] px-5 py-3 text-[11px]">{footer}</div>
    </div>
  );
}

function LoadErrorCard() {
  const { retryLoad, setOffline } = useWallet();
  const [stamped, setStamped] = useState("");

  useEffect(() => {
    setStamped(watDateTime(new Date()));
  }, []);

  return (
    <div className="mt-6 rounded-2xl border border-[#E7EAF0] bg-white px-6 py-12 text-center shadow-sm">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FDECEC] text-[#DC2626]">
        <Icon name="warn" size={26} />
      </span>
      <h2 className="mt-5 text-[20px] font-semibold tracking-tight text-[#1B2430]">We couldn&apos;t load your wallet</h2>
      <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[#8B93A1]">
        This is a connection problem on our side or yours. Your money is safe and your balances haven&apos;t changed.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/support"
          className={`${btnOutline} inline-flex items-center justify-center gap-2`}
        >
          <Icon name="chat" size={15} />
          Contact support
        </Link>
        <button
          type="button"
          onClick={() => {
            setOffline(false);
            retryLoad();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#23406A] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#1B3354]"
        >
          <Icon name="refresh" size={15} />
          Try again
        </button>
      </div>
      <p className="mt-5 text-[11px] text-[#8B93A1]">Error code WLT-503 · {stamped}</p>
    </div>
  );
}

const btnOutline =
  "rounded-lg border border-[#E7EAF0] bg-white px-5 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]";

export default function WalletOverview() {
  const { currency, setCurrency, wallets, modal, openFund, openWithdraw, loadState, isEmpty } = useWallet();
  const w = wallets[currency];

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">Wallet</h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">Manage your funds in all supported currencies.</p>
        </div>

        <div className="flex rounded-full bg-[#F2F4F7] p-1" role="tablist" aria-label="Currency">
          {CURRENCIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={currency === c}
              onClick={() => setCurrency(c)}
              className={`flex items-center gap-2 rounded-full px-5 py-2 text-[13px] transition-colors ${
                currency === c ? "bg-white font-medium text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
              }`}
            >
              <Flag currency={c} />
              {c}
            </button>
          ))}
        </div>
      </div>

      {loadState === "error" ? (
        <LoadErrorCard />
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <BalanceCard
            label="Available Balance"
            value={w.available}
            currency={currency}
            actions={
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={openFund}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#23406A] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1B3354]"
                >
                  <Icon name="plus" size={14} /> Fund
                </button>
                <button
                  type="button"
                  onClick={openWithdraw}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-4 py-2 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
                >
                  <Icon name="arrowDown" size={14} /> Withdraw
                </button>
              </div>
            }
            footer={
              isEmpty ? (
                <span className="text-[#8B93A1]">Fund to get started</span>
              ) : (
                <span className="invisible">spacer</span>
              )
            }
          />

          <BalanceCard
            label="Locked (invested)"
            value={w.locked}
            currency={currency}
            footer={
              isEmpty || w.locked === 0 ? (
                <span className="text-[#8B93A1]">Appears when you invest.</span>
              ) : (
                <>
                  <span className="text-[#16A34A]">↑ 10% (+₦1,485)</span>
                  <span className="text-[#8B93A1]">
                    Investment interest · <span className="text-[#16A34A]">8% p.a</span>
                  </span>
                </>
              )
            }
          />

          <BalanceCard
            label="Pending withdrawal"
            value={w.pending}
            currency={currency}
            footer={
              isEmpty || w.pending === 0 ? (
                <span className="text-[#8B93A1]">Appears when you request a withdrawal.</span>
              ) : (
                <>
                  <span className="text-[#16A34A]">↑ 0% (0)</span>
                  <span className="text-[#8B93A1]">Vs last month</span>
                </>
              )
            }
          />
        </div>
      )}

      {modal === "fund" && <FundModal />}
      {modal === "withdraw" && <WithdrawModal />}
    </section>
  );
}
