"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Status = "Success" | "Pending" | "Failed";

type Transaction = {
  id: string;
  description: string;
  amount: number; // NGN
  reference: string;
  date: string;
  status: Status;
};

const transactions: Transaction[] = [
  { id: "1", description: "Wallet topup", amount: 42000, reference: "ROI-55210", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "2", description: "Wallet topup", amount: 42000, reference: "ROI-55211", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "3", description: "Wallet topup", amount: 42000, reference: "ROI-55212", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "4", description: "Wallet topup", amount: 42000, reference: "ROI-55213", date: "May 16, 2026 · 09:41 AM", status: "Success" },
];

const statusStyles: Record<Status, string> = {
  Success: "bg-[#E7F6EC] text-[#16A34A]",
  Pending: "bg-[#FEF4E2] text-[#D97706]",
  Failed: "bg-[#FDECEC] text-[#DC2626]",
};

const naira = (n: number) =>
  "₦" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function WalletTransactions() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter((t) =>
      [t.description, t.reference, t.status, t.date].some((v) => v.toLowerCase().includes(q)),
    );
  }, [query]);

  function exportCsv() {
    const header = ["Description", "Amount", "Reference", "Date & time", "Status"];
    const rows = filtered.map((t) => [t.description, t.amount, t.reference, t.date, t.status]);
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
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M9 2.5h4.5V7M13.5 2.5 7.5 8.5M12 10v2.5a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1H6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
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
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                        <rect x="2" y="4" width="12" height="9" rx="1.6" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M2 6.5h12M10.5 9.2h2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                    </span>
                    {t.description}
                  </div>
                </td>
                <td className="px-4 py-4">{naira(t.amount)}</td>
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