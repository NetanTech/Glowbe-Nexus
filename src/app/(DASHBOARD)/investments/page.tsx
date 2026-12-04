"use client";

import { useMemo, useState } from "react";
import { Flag, type Currency } from "../wallet/components/wallet-utils";

type Tab = "Overview" | "Analytics" | "Portfolios" | "History";
type Filter = "Active" | "Notice given" | "Matured" | "All";
type Range = "1Y" | "3Y" | "All";

type Placement = {
  id: string;
  name: string;
  term: string;
  principalUsd: number;
  currentUsd: number;
  growthUsd: number;
  maturity: string;
  progress: number;
  status: "Active" | "Notice given" | "Matured";
};

const placements: Placement[] = [
  {
    id: "INV-24817",
    name: "Balanced Growth",
    term: "3 yrs",
    principalUsd: 10000,
    currentUsd: 13545.26,
    growthUsd: 3545.26,
    maturity: "16 May 2028",
    progress: 51,
    status: "Active",
  },
  {
    id: "INV-26033",
    name: "Conservative Growth",
    term: "1 yr",
    principalUsd: 5000,
    currentUsd: 5678.49,
    growthUsd: 678.49,
    maturity: "02 Mar 2027",
    progress: 73,
    status: "Active",
  },
  {
    id: "INV-26391",
    name: "Aggressive Growth",
    term: "5 yrs",
    principalUsd: 8000,
    currentUsd: 8924.5,
    growthUsd: 924.5,
    maturity: "10 Jun 2031",
    progress: 9,
    status: "Active",
  },
  {
    id: "INV-21904",
    name: "Conservative Growth",
    term: "1 yr",
    principalUsd: 4000,
    currentUsd: 4760,
    growthUsd: 760,
    maturity: "12 Jan 2026",
    progress: 100,
    status: "Matured",
  },
];

const allocations = [
  { name: "Balanced Growth", meta: "22% p.a. · 3 yrs", amountUsd: 10000, pct: 43.5, color: "#1E3A5F" },
  { name: "Aggressive Growth", meta: "27% p.a. · 5 yrs", amountUsd: 8000, pct: 34.8, color: "#5C7494" },
  { name: "Conservative Growth", meta: "19% p.a. · 1 yr", amountUsd: 5000, pct: 21.7, color: "#B8C4D4" },
];

const NGN_RATE = 1580;

function formatVal(usd: number, currency: Currency) {
  const val = currency === "USD" ? usd : usd * NGN_RATE;
  const symbol = currency === "USD" ? "$" : "₦";
  return `${symbol}${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function InvestmentsPage() {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [tab, setTab] = useState<Tab>("Overview");
  const [range, setRange] = useState<Range>("All");
  const [filter, setFilter] = useState<Filter>("Active");

  const filtered = useMemo(() => {
    if (filter === "All") return placements;
    return placements.filter((p) => p.status === filter);
  }, [filter]);

  const counts: Record<Filter, number> = {
    Active: placements.filter((p) => p.status === "Active").length,
    "Notice given": placements.filter((p) => p.status === "Notice given").length,
    Matured: placements.filter((p) => p.status === "Matured").length,
    All: placements.length,
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            Investments
          </h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Track your growth portfolios, maturity dates and returns.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-full bg-[#F2F4F7] p-1" role="tablist" aria-label="Currency">
            {(["NGN", "USD"] as const).map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={currency === c}
                onClick={() => setCurrency(c)}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] transition-colors ${
                  currency === c ? "bg-white font-medium text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
                }`}
              >
                <Flag currency={c} />
                {c}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
          >
            <span aria-hidden>+</span> New investment
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-6 border-b border-[#ECEEF2] text-[13px]">
        {(["Overview", "Analytics", "Portfolios", "History"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`pb-3 font-medium transition-colors ${
              tab === item
                ? "border-b-2 border-[#23406A] text-[#23406A]"
                : "text-[#8B93A1] hover:text-[#1B2430]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* 4 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <div className="flex items-center gap-2 text-[12px] text-[#667085]">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F2F4F7] text-[#475467]">
              ▤
            </span>
            Total invested
          </div>
          <p className="mt-4 text-[24px] font-semibold tracking-tight text-[#1B2430]">
            {formatVal(23000, currency)}
          </p>
          <p className="mt-1 text-[12px] text-[#8B93A1]">3 active investments</p>
        </article>

        <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <div className="flex items-center gap-2 text-[12px] text-[#667085]">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F2F4F7] text-[#475467]">
              ◫
            </span>
            Current value
          </div>
          <p className="mt-4 text-[24px] font-semibold tracking-tight text-[#1B2430]">
            {formatVal(28148.25, currency)}
          </p>
          <p className="mt-1 text-[12px] text-[#8B93A1]">Updated today, 00:05 WAT</p>
        </article>

        <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <div className="flex items-center gap-2 text-[12px] text-[#667085]">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F2F4F7] text-[#475467]">
              ↗
            </span>
            Accrued growth
          </div>
          <p className="mt-4 text-[24px] font-semibold tracking-tight text-[#12B76A]">
            +{formatVal(5148.25, currency)}
          </p>
          <p className="mt-1 text-[12px] text-[#8B93A1]">+22.38% on principal</p>
        </article>

        <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <div className="flex items-center gap-2 text-[12px] text-[#667085]">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F2F4F7] text-[#475467]">
              ▦
            </span>
            Next maturity
          </div>
          <p className="mt-4 text-[24px] font-semibold tracking-tight text-[#1B2430]">02 Mar 2027</p>
          <p className="mt-1 text-[12px] text-[#8B93A1]">Conservative · in 98 days</p>
        </article>
      </div>

      {/* Chart + Allocation */}
      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.9fr)]">
        <div className="flex flex-col rounded-xl border border-[#ECEEF2] bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[12px] text-[#8B93A1]">Portfolio value</p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="text-[22px] font-semibold tracking-tight text-[#1B2430]">
                  {formatVal(28148.25, currency)}
                </span>
                <span className="rounded-full bg-[#E7F6EC] px-2.5 py-0.5 text-[11px] font-medium text-[#12B76A]">
                  +{formatVal(5148.25, currency)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 text-[11px] text-[#667085]">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-3 bg-[#1E3A5F]" /> Actual
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-3 border-t border-dashed border-[#98A2B3]" />
                  Projected to maturity
                </span>
              </div>

              <div className="flex rounded-lg bg-[#F2F4F7] p-0.5 text-[11px]">
                {(["1Y", "3Y", "All"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      range === r ? "bg-white text-[#1B2430] shadow-xs" : "text-[#8B93A1]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-[36px_1fr] gap-2">
            <div className="flex h-[200px] flex-col justify-between text-[10px] text-[#98A2B3]">
              <span>$40k</span>
              <span>$30k</span>
              <span>$20k</span>
              <span>$10k</span>
              <span>$0</span>
            </div>
            <div>
              <svg viewBox="0 0 600 200" className="h-[200px] w-full">
                <defs>
                  <linearGradient id="invArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#1E3A5F" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[20, 65, 110, 155, 195].map((y) => (
                  <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#EEF1F4" />
                ))}
                <path
                  d="M 0 150 L 65 148 L 130 132 L 195 102 L 245 92 L 280 72 L 280 195 L 0 195 Z"
                  fill="url(#invArea)"
                />
                <path
                  d="M 0 150 L 65 148 L 130 132 L 195 102 L 245 92 L 280 72"
                  fill="none"
                  stroke="#1E3A5F"
                  strokeWidth="2"
                />
                <path
                  d="M 280 72 L 560 22"
                  fill="none"
                  stroke="#98A2B3"
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                />
                <line x1="280" x2="280" y1="72" y2="195" stroke="#CBD5E1" />
                <circle cx="280" cy="72" r="4.5" fill="white" stroke="#1E3A5F" strokeWidth="2.5" />
                <g transform="translate(120, 8)">
                  <rect width="132" height="44" rx="8" fill="#1E3A5F" />
                  <text x="12" y="20" fontSize="9.5" fill="#CBD5E1">
                    Today · 24 Nov 2026
                  </text>
                  <text x="12" y="36" fontSize="12" fontWeight="600" fill="white">
                    {formatVal(28148.25, currency)}
                  </text>
                </g>
              </svg>
              <div className="mt-1 grid grid-cols-7 text-[10px] text-[#98A2B3]">
                {["May 25", "Nov 25", "May 26", "Nov 26", "May 27", "Nov 27", "May 28"].map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-[#98A2B3]">
            Illustrative projection using each portfolio&apos;s midpoint contract rate. Not guaranteed.
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#ECEEF2] bg-white p-5">
          <div>
            <h2 className="text-[14px] font-semibold text-[#1B2430]">Allocation by portfolio</h2>

            <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-[#F2F4F7]">
              {allocations.map((a) => (
                <span
                  key={a.name}
                  style={{ width: `${a.pct}%`, backgroundColor: a.color }}
                  className="h-full border-r border-white last:border-r-0"
                />
              ))}
            </div>

            <div className="mt-5 divide-y divide-[#F2F4F7]">
              {allocations.map((a) => (
                <div key={a.name} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: a.color }}
                    />
                    <div>
                      <p className="text-[13px] font-medium text-[#1B2430]">{a.name}</p>
                      <p className="text-[11px] text-[#8B93A1]">{a.meta}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-semibold text-[#1B2430]">
                      {formatVal(a.amountUsd, currency)}
                    </p>
                    <p className="text-[11px] text-[#8B93A1]">{a.pct}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-[#F8F9FB] p-3 text-[11px] leading-relaxed text-[#667085]">
            <span className="mt-0.5 text-[#8B93A1]" aria-hidden>
              ⓘ
            </span>
            <p>
              {currency === "USD"
                ? "NGN placements are tracked in a separate ledger. Switch to NGN to view them."
                : "USD placements are tracked in a separate ledger. Switch to USD to view them."}
            </p>
          </div>
        </div>
      </div>

      {/* Filter pills + Download statement */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F8F9FB] p-1">
          {(["Active", "Notice given", "Matured", "All"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] transition-colors ${
                filter === item
                  ? "bg-white font-medium text-[#1B2430] shadow-xs"
                  : "text-[#667085] hover:text-[#1B2430]"
              }`}
            >
              {item}
              <span className="rounded-full bg-[#EEF1F4] px-1.5 py-0.5 text-[10px] text-[#475467]">
                {counts[item]}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
        >
          <span aria-hidden>⇩</span> Download statement
        </button>
      </div>

      {/* Placements table */}
      <div className="overflow-x-auto rounded-xl border border-[#ECEEF2] bg-white">
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead className="border-b border-[#ECEEF2] bg-[#FAFBFD] text-[12px] font-medium text-[#667085]">
            <tr>
              <th className="px-5 py-3.5">Portfolio</th>
              <th className="px-4 py-3.5">Principal</th>
              <th className="px-4 py-3.5">Current value</th>
              <th className="px-4 py-3.5">Growth</th>
              <th className="px-4 py-3.5">Maturity</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right" aria-label="Details" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2F4F7]">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-[#FAFBFD]">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F7] text-[13px] text-[#475467]">
                      ▤
                    </span>
                    <div>
                      <p className="font-medium text-[#1B2430]">{item.name}</p>
                      <p className="text-[11px] text-[#8B93A1]">
                        {item.id} · {item.term}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 font-medium text-[#1B2430]">
                  {formatVal(item.principalUsd, currency)}
                </td>
                <td className="px-4 py-4 font-medium text-[#1B2430]">
                  {formatVal(item.currentUsd, currency)}
                </td>
                <td className="px-4 py-4 font-medium text-[#12B76A]">
                  +{formatVal(item.growthUsd, currency)}
                </td>
                <td className="px-4 py-4">
                  <p className="text-[12px] font-medium text-[#1B2430]">{item.maturity}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#EEF1F4]">
                      <div
                        className="h-full rounded-full bg-[#1E3A5F]"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#8B93A1]">{item.progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      item.status === "Active"
                        ? "bg-[#E7F6EC] text-[#16A34A]"
                        : "bg-[#F2F4F7] text-[#667085]"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <button
                    type="button"
                    aria-label={`View ${item.name}`}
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
          </tbody>
        </table>
      </div>

      {/* Risk disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-[#ECEEF2] bg-[#FAFBFD] p-4 text-[12px] leading-relaxed text-[#667085]">
        <span className="mt-0.5 text-[#8B93A1]" aria-hidden>
          ⓘ
        </span>
        <div>
          <p className="font-semibold text-[#1B2430]">Risk disclosure</p>
          <p className="mt-1">
            Trading forex involves significant risk. Past performance is not a guarantee of future
            results. Figures are illustrative projections using the midpoint of each portfolio&apos;s
            target annual growth objective, shown to demonstrate the potential effect of long-term
            compounding.
          </p>
        </div>
      </div>
    </div>
  );
}
