"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Icon } from "../../components/icons";
import CurrencyToggle from "../../components/CurrencyToggle";
import { downloadFile, formatMoney, type Currency } from "../../components/wallet-utils";
import ReceiptDrawer from "./ReceiptDrawer";
import {
  KIND_ICON,
  KIND_LABEL,
  STATUS_STYLE,
  TRANSACTIONS,
  daysAgo,
  formatTxDate,
  type TxKind,
  type TxStatus,
  type WalletTx,
} from "./transactions-data";

const PAGE_SIZE = 8;

const RANGES = [
  { id: "30", label: "Last 30 days", days: 30 },
  { id: "90", label: "Last 90 days", days: 90 },
  { id: "365", label: "Last 12 months", days: 365 },
  { id: "all", label: "All time", days: Infinity },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="relative flex items-center gap-1 rounded-lg border border-[#E7EAF0] bg-white py-2 pl-3 pr-8 text-[12px] text-[#1B2430] focus-within:border-[#23406A]">
      {label ? <span className="font-medium">{label}:</span> : null}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-transparent font-medium outline-none"
      >
        {children}
      </select>
      <Icon name="chevron" size={14} className="pointer-events-none absolute right-2.5 text-[#667085]" />
    </label>
  );
}

export default function TransactionsScreen() {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<TxKind | "all">("all");
  const [status, setStatus] = useState<TxStatus | "all">("all");
  const [range, setRange] = useState<RangeId>("all");
  const [page, setPage] = useState(1);
  const [receipt, setReceipt] = useState<WalletTx | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const maxDays = RANGES.find((r) => r.id === range)?.days ?? Infinity;
    return TRANSACTIONS[currency]
      .filter((t) => kind === "all" || t.kind === kind)
      .filter((t) => status === "all" || t.status === status)
      .filter((t) => daysAgo(t.date) <= maxDays)
      .filter((t) => !q || [t.title, t.reference, t.detail].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [currency, query, kind, status, range]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = (currentPage - 1) * PAGE_SIZE + rows.length;

  function resetPage<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      setPage(1);
    };
  }

  function exportCsv() {
    const header = ["Description", "Reference", "Amount", "Balance after", "Date & time", "Status"];
    const body = filtered.map((t) => [
      t.title,
      t.reference,
      t.amount,
      t.balanceAfter ?? "",
      formatTxDate(t.date),
      t.status,
    ]);
    const csv = [header, ...body]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    downloadFile(`transactions-${currency.toLowerCase()}.csv`, csv, "text/csv;charset=utf-8;");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-[#8B93A1]">
            <Link href="/wallet" className="hover:text-[#1B2430]">
              Wallet
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-[#1B2430]">Transactions</span>
          </nav>
          <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            Transactions
          </h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Every deposit, investment, payout and purchase in your {currency} wallet.
          </p>
        </div>

        <CurrencyToggle value={currency} onChange={resetPage(setCurrency)} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex w-full items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 focus-within:border-[#23406A] sm:w-[280px]">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
            <circle cx="7" cy="7" r="4.7" stroke="#8B93A1" strokeWidth="1.3" />
            <path d="m10.6 10.6 3 3" stroke="#8B93A1" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => resetPage(setQuery)(e.target.value)}
            placeholder="Search by reference or description"
            className="w-full bg-transparent text-[12px] text-[#1B2430] outline-none placeholder:text-[#8B93A1]"
          />
        </label>

        <FilterSelect label="Type" value={kind} onChange={(v) => resetPage(setKind)(v as TxKind | "all")}>
          <option value="all">All</option>
          {(Object.keys(KIND_LABEL) as TxKind[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABEL[k]}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect label="Status" value={status} onChange={(v) => resetPage(setStatus)(v as TxStatus | "all")}>
          <option value="all">All</option>
          {(Object.keys(STATUS_STYLE) as TxStatus[]).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect value={range} onChange={(v) => resetPage(setRange)(v as RangeId)}>
          {RANGES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </FilterSelect>

        <button
          type="button"
          onClick={exportCsv}
          className="flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB] sm:ml-auto"
        >
          <Icon name="download" size={14} />
          Export CSV
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#ECEEF2] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px] text-[#1B2430]">
            <thead className="border-b border-[#ECEEF2] bg-[#FAFBFD] text-[12px] text-[#667085]">
              <tr>
                <th className="px-5 py-3.5 font-medium">Description</th>
                <th className="px-4 py-3.5 text-right font-medium">Amount</th>
                <th className="px-4 py-3.5 font-medium">Balance after</th>
                <th className="px-4 py-3.5 font-medium">Date &amp; time</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="w-12 px-4 py-3.5" aria-label="View receipt" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
                        <Icon name={KIND_ICON[t.kind]} size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium">{t.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#8B93A1]">
                          {t.reference} · {t.detail}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-4 text-right font-medium ${
                      t.amount > 0 && t.status !== "Failed" ? "text-[#16A34A]" : "text-[#1B2430]"
                    }`}
                  >
                    {t.amount > 0 ? "+" : "-"}
                    {formatMoney(Math.abs(t.amount), currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#475467]">
                    {t.balanceAfter === null ? "-" : formatMoney(t.balanceAfter, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#475467]">{formatTxDate(t.date)}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[t.status]}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setReceipt(t)}
                      aria-label={`View receipt for ${t.reference}`}
                      className="rounded-md p-1.5 text-[#8B93A1] hover:bg-[#F2F4F7] hover:text-[#1B2430]"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                        <path d="M1.5 8S4 3.8 8 3.8 14.5 8 14.5 8 12 12.2 8 12.2 1.5 8 1.5 8Z" stroke="currentColor" strokeWidth="1.2" />
                        <circle cx="8" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <p className="text-[13px] text-[#8B93A1]">No transactions match these filters</p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setKind("all");
                        setStatus("all");
                        setRange("all");
                        setPage(1);
                      }}
                      className="mt-4 rounded-lg border border-[#E7EAF0] bg-white px-4 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
                    >
                      Clear all filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEEF2] px-5 py-3.5">
          <p className="text-[12px] text-[#8B93A1]">
            Showing {from}-{to} of {filtered.length} transactions
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E7EAF0] text-[#475467] disabled:opacity-40"
            >
              <Icon name="chevron" size={14} className="rotate-90" />
            </button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                aria-current={n === currentPage ? "page" : undefined}
                className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-[12px] font-medium ${
                  n === currentPage
                    ? "bg-[#23406A] text-white"
                    : "border border-[#E7EAF0] text-[#475467] hover:bg-[#F8F9FB]"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={currentPage === pageCount}
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E7EAF0] text-[#475467] disabled:opacity-40"
            >
              <Icon name="chevron" size={14} className="-rotate-90" />
            </button>
          </div>
        </div>
      </div>

      {receipt && <ReceiptDrawer tx={receipt} currency={currency} onClose={() => setReceipt(null)} />}
    </div>
  );
}
