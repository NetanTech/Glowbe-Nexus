"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DISPLAY_CURRENCY_EVENT,
  setDisplayCurrency,
  type DisplayCurrency,
} from "@/src/lib/display-currency";
import { convert, Flag, formatMoney, type Currency } from "../wallet/components/wallet-utils";
import { useDisplayCurrency } from "@/src/lib/use-display-currency";
import InvestmentsAnalytics from "./components/InvestmentsAnalytics";
import InvestmentsEmpty from "./components/InvestmentsEmpty";
import InvestmentsHistory from "./components/InvestmentsHistory";
import InvestmentsPortfolios from "./components/InvestmentsPortfolios";
import MaturityReachedModal from "./components/MaturityReachedModal";
import PortfolioValueChart from "./components/PortfolioValueChart";
import { fetchInvestments } from "@/src/lib/investments-api";
import {
  apiInvestmentToPlacement,
  placements as demoPlacements,
  type Placement,
  type PlacementStatus,
} from "./investments-data";

type Tab = "Overview" | "Analytics" | "Portfolios" | "History";
type Filter = PlacementStatus | "All";
type Range = "1Y" | "3Y" | "All";

function formatVal(amount: number, from: Currency, display: Currency) {
  return formatMoney(convert(amount, from, display), display);
}

function sumInDisplay(placements: Placement[], display: Currency, pick: (item: Placement) => number) {
  return placements.reduce((total, item) => total + convert(pick(item), item.currency, display), 0);
}

/** Iconsax Linear: document-download */
function DocumentDownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 11v6l2-2M9 17l-2-2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 10v5c0 5-2 7-7 7H9c-5 0-7-2-7-7V9c0-5 2-7 7-7h5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 10h-4c-3 0-4-1-4-4V2l8 8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconWell({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#1B2838]">
      {children}
    </span>
  );
}

/** Iconsax Linear: strongbox-2 */
function Strongbox2Icon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 19h8c2 0 3-1 3-3V8c0-2-1-3-3-3H8C6 5 5 6 5 8v8c0 2 1 3 3 3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 9.5h2.48a2.5 2.5 0 0 1 0 5H5M19 9.99h-3M19 14h-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.2 12h.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: chart-2 */
function Chart2Icon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 18.5c1.1 0 2-.9 2-2v-9c0-1.1-.9-2-2-2s-2 .9-2 2v9a2 2 0 0 0 2 2ZM8.5 18.5c1.1 0 2-.9 2-2V13c0-1.1-.9-2-2-2s-2 .9-2 2v3.5a2 2 0 0 0 2 2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: trend-up */
function TrendUpIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m16.5 9.5-4.2 4.2-1.6-2.4-3.2 3.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 9.5h2v2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: calendar-tick */
function CalendarTickIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 2v3M16 2v3M3.5 9.09h17M22 19c0 .75-.21 1.46-.58 2.06A3.97 3.97 0 0 1 18 23c-1.01 0-1.93-.37-2.63-1-.31-.26-.58-.58-.79-.94A3.92 3.92 0 0 1 14 19c0-2.21 1.79-4 4-4 1.2 0 2.27.53 3 1.36A4 4 0 0 1 22 19Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m16.44 19 .99.99 2.13-1.97"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 8.5v7.86c-.73-.83-1.8-1.36-3-1.36-2.21 0-4 1.79-4 4 0 .75.21 1.46.58 2.06.21.36.48.68.79.94H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.995 13.7h.01M8.294 13.7h.01M8.294 16.7h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MetricCard({
  label,
  value,
  footnote,
  valueClassName = "text-[#1B2430]",
  icon,
}: {
  label: string;
  value: string;
  footnote: string;
  valueClassName?: string;
  icon: ReactNode;
}) {
  return (
    <article className="flex min-h-[124px] flex-col gap-3 rounded-[10px] border border-[#E7E7E7] bg-white p-4">
      <div className="flex items-center gap-2.5">
        <IconWell>{icon}</IconWell>
        <p className="text-[13px] text-[#667085]">{label}</p>
      </div>
      <p className={`text-[24px] font-semibold tracking-tight ${valueClassName}`}>{value}</p>
      <p className="text-[12px] text-[#8B93A1]">{footnote}</p>
    </article>
  );
}

function maturedSeenKey(id: string) {
  return `glowbe:matured-seen:${id}`;
}

export default function InvestmentsScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currency: displayCurrency } = useDisplayCurrency();
  const [currency, setCurrencyState] = useState<Currency>("NGN");
  const [tab, setTab] = useState<Tab>("Overview");
  const [range, setRange] = useState<Range>("All");
  const [filter, setFilter] = useState<Filter>("Active");
  const [maturedPlacement, setMaturedPlacement] = useState<Placement | null>(null);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [loaded, setLoaded] = useState(false);

  function setCurrency(next: Currency) {
    setCurrencyState(next);
    setDisplayCurrency(next as DisplayCurrency);
  }

  useEffect(() => {
    setCurrencyState(displayCurrency);
    const onCurrency = (e: Event) => setCurrencyState((e as CustomEvent<DisplayCurrency>).detail);
    window.addEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
    return () => window.removeEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
  }, [displayCurrency]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const rows = await fetchInvestments();
        if (!active) return;
        if (rows.length > 0) setPlacements(rows.map(apiInvestmentToPlacement));
        else if (searchParams.get("demo") === "1") setPlacements(demoPlacements);
        else setPlacements([]);
      } catch {
        if (active) setPlacements(searchParams.get("demo") === "1" ? demoPlacements : []);
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const isEmpty = !loaded || placements.length === 0 || searchParams.get("empty") === "1";
  const forceMatured = searchParams.get("matured") === "1";

  const filtered = useMemo(() => {
    if (filter === "All") return placements;
    return placements.filter((p) => p.status === filter);
  }, [filter, placements]);

  const investedTotal = sumInDisplay(placements, currency, (item) => item.principalUsd);
  const currentTotal = sumInDisplay(placements, currency, (item) => item.currentUsd);
  const growthTotal = sumInDisplay(placements, currency, (item) => item.growthUsd);
  const activeCount = placements.filter((item) => item.status === "Active").length;
  const growthPct = investedTotal > 0 ? ((growthTotal / investedTotal) * 100).toFixed(2) : "0.00";
  const liveAllocations = placements.map((item, index) => {
    const amount = convert(item.currentUsd, item.currency, currency);
    return {
      id: item.id,
      name: item.name,
      meta: `${item.contractRate}% p.a. · ${item.term}`,
      amount,
      pct: currentTotal > 0 ? Math.round((amount / currentTotal) * 1000) / 10 : 0,
      color: ["#1E3A5F", "#5C7494", "#B8C4D4", "#8AA0B8"][index % 4],
    };
  });

  const counts: Record<Filter, number> = {
    Active: placements.filter((p) => p.status === "Active").length,
    "Notice given": placements.filter((p) => p.status === "Notice given").length,
    Matured: placements.filter((p) => p.status === "Matured").length,
    All: placements.length,
  };

  useEffect(() => {
    if (isEmpty) {
      setMaturedPlacement(null);
      return;
    }
    const matured = placements.find((p) => p.status === "Matured") ?? null;
    if (!matured) {
      setMaturedPlacement(null);
      return;
    }
    if (forceMatured) {
      setMaturedPlacement(matured);
      return;
    }
    try {
      if (sessionStorage.getItem(maturedSeenKey(matured.id))) {
        setMaturedPlacement(null);
        return;
      }
    } catch {
      // ignore
    }
    setMaturedPlacement(matured);
  }, [forceMatured, isEmpty]);

  function dismissMaturedModal() {
    if (maturedPlacement) {
      try {
        sessionStorage.setItem(maturedSeenKey(maturedPlacement.id), "1");
      } catch {
        // ignore
      }
    }
    setMaturedPlacement(null);
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      {maturedPlacement ? (
        <MaturityReachedModal placement={maturedPlacement} onClose={dismissMaturedModal} />
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            Investments
          </h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Track your growth portfolios, maturity dates and returns.
          </p>
        </div>

        {isEmpty ? (
          <div className="flex rounded-full bg-[#F2F4F7] p-1" role="tablist" aria-label="Currency">
            {(["NGN", "USD"] as const).map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={currency === c}
                onClick={() => setCurrency(c)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13px] transition-colors ${
                  currency === c ? "bg-white font-medium text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
                }`}
              >
                <Flag currency={c} size={18} />
                {c}
              </button>
            ))}
          </div>
        ) : null}

        {!isEmpty && (tab === "Overview" || tab === "History") ? (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full bg-[#F2F4F7] p-1" role="tablist" aria-label="Currency">
              {(["NGN", "USD"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={currency === c}
                  onClick={() => setCurrency(c)}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13px] transition-colors ${
                    currency === c ? "bg-white font-medium text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
                  }`}
                >
                  <Flag currency={c} size={18} />
                  {c}
                </button>
              ))}
            </div>

            <Link
              href="/investments/new"
              className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M7 2.5v9M2.5 7h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              New investment
            </Link>
          </div>
        ) : null}

        {!isEmpty && tab === "Portfolios" ? (
          <Link
            href="/investments/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M7 2.5v9M2.5 7h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            New investment
          </Link>
        ) : null}

        {!isEmpty && tab === "Analytics" ? (
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            <DocumentDownloadIcon />
            Export report
          </button>
        ) : null}
      </div>

      {isEmpty ? <InvestmentsEmpty /> : null}

      {!isEmpty ? (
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
      ) : null}

      {!isEmpty && tab === "Analytics" ? <InvestmentsAnalytics /> : null}
      {!isEmpty && tab === "Portfolios" ? <InvestmentsPortfolios /> : null}
      {!isEmpty && tab === "History" ? <InvestmentsHistory /> : null}

      {!isEmpty && tab === "Overview" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Total invested"
              value={formatMoney(investedTotal, currency)}
              footnote={`${activeCount} active investment${activeCount === 1 ? "" : "s"}`}
              icon={<Strongbox2Icon />}
            />
            <MetricCard
              label="Current value"
              value={formatMoney(currentTotal, currency)}
              footnote="Updated today, 00:05 WAT"
              icon={<Chart2Icon />}
            />
            <MetricCard
              label="Accrued growth"
              value={`+${formatMoney(growthTotal, currency)}`}
              footnote={`+${growthPct}% on principal`}
              valueClassName="text-[#12B76A]"
              icon={<TrendUpIcon />}
            />
            <MetricCard
              label="Next maturity"
              value="02 Mar 2027"
              footnote="Conservative · in 98 days"
              icon={<CalendarTickIcon />}
            />
          </div>

          <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,0.9fr)]">
            <PortfolioValueChart
              valueLabel={formatMoney(currentTotal, currency)}
              growthLabel={formatMoney(growthTotal, currency)}
              range={range}
              onRangeChange={setRange}
            />

            <div className="flex flex-col rounded-[10px] border border-[#E7E7E7] bg-white p-4 sm:p-5">
              <h2 className="text-[14px] font-semibold text-[#1B2430]">Allocation by portfolio</h2>

              <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-[#F2F4F7]">
                {liveAllocations.map((a) => (
                  <span
                    key={a.id}
                    style={{ width: `${a.pct}%`, backgroundColor: a.color }}
                    className="h-full border-r border-white last:border-r-0"
                  />
                ))}
              </div>

              <div className="mt-2 flex flex-1 flex-col divide-y divide-[#F2F4F7]">
                {liveAllocations.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: a.color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[#1B2430]">{a.name}</p>
                        <p className="text-[11px] text-[#8B93A1]">{a.meta}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[13px] font-semibold text-[#1B2430]">
                        {formatMoney(a.amount, currency)}
                      </p>
                      <p className="text-[11px] text-[#8B93A1]">{a.pct}%</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-auto flex items-start gap-2.5 rounded-[10px] bg-[#F8F9FB] p-3 text-[11px] leading-relaxed text-[#667085]">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="mt-0.5 shrink-0 text-[#8B93A1]"
                  aria-hidden
                >
                  <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.2" />
                  <path
                    d="M7 6.2V9.5M7 4.5v.2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
                <p>
                  {currency === "USD"
                    ? "NGN placements are tracked in a separate ledger. Switch to NGN to view them."
                    : "USD placements are tracked in a separate ledger. Switch to USD to view them."}
                </p>
              </div>
            </div>
          </div>

          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[15px] font-semibold text-[#1B2430]">Portfolio</h2>
                <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F8F9FB] p-1">
                  {(["Active", "Notice given", "Matured", "All"] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFilter(item)}
                      className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] transition-colors ${
                        filter === item
                          ? "bg-white font-medium text-[#1B2430] shadow-sm"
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
              </div>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path
                    d="M7 2v7M4.5 6.5 7 9l2.5-2.5M2.5 11.5h9"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Download statement
              </button>
            </div>

            <div className="overflow-x-auto rounded-[10px] border border-[#E7E7E7] bg-white">
              <table className="w-full min-w-[760px] text-left text-[13px]">
                <thead className="border-b border-[#E7E7E7] bg-[#FAFBFD] text-[12px] font-medium text-[#667085]">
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
                    <tr
                      key={item.id}
                      onDoubleClick={() => router.push(`/investments/${item.id}`)}
                      className="cursor-pointer hover:bg-[#FAFBFD]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EEF2F7] text-[#23406A]">
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
                              <rect
                                x="2"
                                y="2"
                                width="5"
                                height="5"
                                rx="1"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                              <rect
                                x="9"
                                y="2"
                                width="5"
                                height="5"
                                rx="1"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                              <rect
                                x="2"
                                y="9"
                                width="5"
                                height="5"
                                rx="1"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                              <rect
                                x="9"
                                y="9"
                                width="5"
                                height="5"
                                rx="1"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              />
                            </svg>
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
                        {formatVal(item.principalUsd, item.currency, currency)}
                      </td>
                      <td className="px-4 py-4 font-medium text-[#1B2430]">
                        {formatVal(item.currentUsd, item.currency, currency)}
                      </td>
                      <td className="px-4 py-4 font-medium text-[#12B76A]">
                        +{formatVal(item.growthUsd, item.currency, currency)}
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
                              : item.status === "Notice given"
                                ? "bg-[#FEF0C7] text-[#B54708]"
                                : "bg-[#F2F4F7] text-[#667085]"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/investments/${item.id}`}
                          aria-label={`View ${item.name}`}
                          className="inline-flex rounded-md p-1.5 text-[#8B93A1] hover:bg-[#F2F4F7] hover:text-[#1B2430]"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                            <path
                              d="M1.5 8S4 3.8 8 3.8 14.5 8 14.5 8 12 12.2 8 12.2 1.5 8 1.5 8Z"
                              stroke="currentColor"
                              strokeWidth="1.2"
                            />
                            <circle cx="8" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.2" />
                          </svg>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="flex items-start gap-2.5">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              className="mt-0.5 shrink-0 text-[#505050]"
              aria-hidden
            >
              <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M7 6.2V9.5M7 4.5v.2"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <p className="font-dm text-[12px] font-semibold leading-[20px] tracking-[-0.02em] text-[#1B2430]">
                Risk disclosure
              </p>
              <p className="mt-1 font-dm text-[12px] font-normal leading-[20px] tracking-[-0.02em] text-[#505050]">
                Trading forex involves significant risk. Past performance is not a guarantee of
                future results. Figures are illustrative projections using the midpoint of each
                portfolio&apos;s target annual growth objective, shown to demonstrate the potential
                effect of long-term compounding.
              </p>
            </div>
          </div>
        </>
      ) : null}

    </div>
  );
}
