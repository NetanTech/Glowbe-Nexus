"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { WalletEmptyIcon } from "../../../../../public/svgs/svg";
import { Icon } from "./icons";
import { useWallet } from "./WalletContext";
import { formatMoney } from "./wallet-utils";

const statusStyles = {
  Success: "bg-[#E7F6EC] text-[#16A34A]",
  Pending: "bg-[#FEF4E2] text-[#D97706]",
  Failed: "bg-[#FDECEC] text-[#DC2626]",
  Cancelled: "bg-[#F2F4F7] text-[#667085]",
} as const;

export default function WalletTransactions() {
  const { transactions, openFund, loadState, isEmpty } = useWallet();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter((t) =>
      [t.description, t.reference, t.status, t.date].some((v) => v.toLowerCase().includes(q)),
    );
  }, [query, transactions]);

  function exportCsv() {
    const header = ["Description", "Amount", "Currency", "Reference", "Date & time", "Status"];
    const rows = filtered.map((t) => [t.description, t.amount, t.currency, t.reference, t.date, t.status]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "wallet-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loadState === "error") return null;

  if (isEmpty || transactions.length === 0) {
    return (
      <section className="rounded-2xl border border-[#E7EAF0] bg-white px-6 py-14 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center" aria-hidden>
          <WalletEmptyIcon />
        </span>
        <p className="mx-auto mt-5 max-w-lg text-[14px] leading-relaxed text-[#667085]">
          No transactions yet. Fund your wallet by card, bank transfer, USSD, PayPal or your dedicated Moniepoint
          account. Every deposit, investment and payout will be listed here.
        </p>
        <button
          type="button"
          onClick={openFund}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#1B3354]"
        >
          <Icon name="wallet" size={15} />
          Fund your wallet
        </button>
        <p className="mt-4 text-[11px] text-[#8B93A1]">
          Withdraw is available once you have a balance and your identity is verified.
        </p>
      </section>
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <h2 className="text-[17px] font-medium text-[#1B2430]">Recent Transactions</h2>
          <Link href="/wallet/transactions" className="text-[12px] font-medium text-[#23406A] hover:underline">
            View all
          </Link>
          <Link href="/wallet/withdrawals" className="text-[12px] font-medium text-[#23406A] hover:underline">
            Withdrawals
          </Link>
        </div>

        <div className="flex w-full items-center gap-3 sm:w-auto">
          <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3 py-2 sm:w-[300px] sm:flex-none">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
              <circle cx="7" cy="7" r="4.7" stroke="#1B2430" strokeWidth="1.3" />
              <path d="m10.6 10.6 3 3" stroke="#1B2430" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent text-[12px] outline-none placeholder:text-[#8B93A1]"
            />
          </label>

          <button
            type="button"
            onClick={exportCsv}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            <Icon name="share" size={14} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-[#E7EAF0]">
        <table className="w-full min-w-[720px] text-left text-[13px] text-[#1B2430]">
          <thead className="bg-[#F6F7F9] text-[13px] text-[#4B5563]">
            <tr>
              <th className="px-6 py-3.5 font-medium">Description</th>
              <th className="px-4 py-3.5 font-medium">Amount</th>
              <th className="px-4 py-3.5 font-medium">Reference</th>
              <th className="px-4 py-3.5 font-medium">Date &amp; time</th>
              <th className="px-4 py-3.5 font-medium">Status</th>
              <th className="w-10 px-4 py-3.5" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-t border-[#E7EAF0]">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#4B5563]">
                      <Icon name="wallet" size={16} />
                    </span>
                    {t.description}
                  </div>
                </td>
                <td className="px-4 py-4">{formatMoney(t.amount, t.currency)}</td>
                <td className="px-4 py-4">{t.reference}</td>
                <td className="whitespace-nowrap px-4 py-4">{t.date}</td>
                <td className="px-4 py-4">
                  <span className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${statusStyles[t.status]}`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <button type="button" aria-label="More actions" className="text-[#1B2430]">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                      <circle cx="8" cy="3.5" r="1.1" />
                      <circle cx="8" cy="8" r="1.1" />
                      <circle cx="8" cy="12.5" r="1.1" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-[13px] text-[#8B93A1]">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
