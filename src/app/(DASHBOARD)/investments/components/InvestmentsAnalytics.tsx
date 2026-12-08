"use client";

import Link from "next/link";
import { Flag } from "../../wallet/components/wallet-utils";

const bottomTextClass =
  "font-dm text-[12px] font-normal leading-[20px] tracking-[-0.02em] text-[#505050]";

/** Iconsax Linear: calendar-tick */
function CalendarTickIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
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

const usdLedger = {
  active: 5,
  expired: 0,
  invested: "$23,000.00",
  current: "$28,148.25",
  growth: "+$5,148.25",
};

const ngnLedger = {
  active: 3,
  earlyExit: 1,
  invested: "₦2,250,000.00",
  current: "₦2,645,753.83",
  growth: "+₦395,753.83",
};

const growthByPortfolio = [
  { name: "Balanced Growth", rate: "22%", growth: "+$3,545.26", pct: 100, color: "#1E3A5F" },
  { name: "Aggressive Growth", rate: "21%", growth: "+$924.50", pct: 78, color: "#3D5A80" },
  { name: "Conservative Growth", rate: "14%", growth: "+$678.49", pct: 52, color: "#98A2B3" },
];

const statusMix = [
  { label: "Active", count: 5, color: "#1E3A5F" },
  { label: "Matured", count: 2, color: "#98A2B3" },
  { label: "Early exit", count: 1, color: "#F79009" },
];

const upcoming = [
  {
    id: "INV-28033",
    name: "Conservative Growth",
    date: "02 Mar 2027",
    days: 96,
    projected: "$5,950.00",
  },
  {
    id: "INV-27310",
    name: "Balanced Growth (NGN)",
    date: "01 Aug 2027",
    days: 250,
    projected: "₦915,000.00",
  },
  {
    id: "INV-26877",
    name: "Aggressive Growth (NGN)",
    date: "10 Jan 2028",
    days: 412,
    projected: "₦2,419,350.00",
  },
  {
    id: "INV-24817",
    name: "Balanced Growth",
    date: "16 May 2028",
    days: 539,
    projected: "$18,158.48",
  },
];

function LedgerCard({
  currency,
  meta,
  invested,
  current,
  growth,
}: {
  currency: "USD" | "NGN";
  meta: string;
  invested: string;
  current: string;
  growth: string;
}) {
  return (
    <article className="rounded-[12px] border border-[#E7E7E7] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Flag currency={currency} size={20} />
          <div>
            <p className="text-[14px] font-semibold text-[#1B2430]">{currency} ledger</p>
            <p className="text-[12px] text-[#8B93A1]">{meta}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-stretch">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-[#8B93A1]">Total invested</p>
          <p className="mt-1 text-[16px] font-semibold text-[#1B2430]">{invested}</p>
        </div>
        <div
          aria-hidden
          className="hidden self-center border-l border-[#E7E7E7] sm:block sm:h-14"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-[#8B93A1]">Current value</p>
          <p className="mt-1 text-[16px] font-semibold text-[#1B2430]">{current}</p>
        </div>
        <div
          aria-hidden
          className="hidden self-center border-l border-[#E7E7E7] sm:block sm:h-14"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-[#8B93A1]">Total growth</p>
          <p className="mt-1 text-[16px] font-semibold text-[#12B76A]">{growth}</p>
        </div>
      </div>
    </article>
  );
}

function StatusDonut() {
  const total = statusMix.reduce((sum, item) => sum + item.count, 0);
  const radius = 54;
  const stroke = 16;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="relative mx-auto flex h-[160px] w-[160px] items-center justify-center">
      <svg width="160" height="160" viewBox="0 0 160 160" aria-hidden>
        <circle cx="80" cy="80" r={radius} fill="none" stroke="#F2F4F7" strokeWidth={stroke} />
        {statusMix.map((item) => {
          const length = (item.count / total) * circumference;
          const dashoffset = -offset;
          offset += length;
          return (
            <circle
              key={item.label}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth={stroke}
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={dashoffset}
              strokeLinecap="butt"
              transform="rotate(-90 80 80)"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[22px] font-semibold text-[#1B2430]">{total}</p>
        <p className="text-[11px] text-[#8B93A1]">investments</p>
      </div>
    </div>
  );
}

export default function InvestmentsAnalytics() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <LedgerCard
          currency="USD"
          meta={`${usdLedger.active} active · ${usdLedger.expired} expired`}
          invested={usdLedger.invested}
          current={usdLedger.current}
          growth={usdLedger.growth}
        />
        <LedgerCard
          currency="NGN"
          meta={`${ngnLedger.active} active · ${ngnLedger.earlyExit} early exit`}
          invested={ngnLedger.invested}
          current={ngnLedger.current}
          growth={ngnLedger.growth}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-[12px] border border-[#E7E7E7] bg-white p-5">
          <h2 className="text-[14px] font-semibold text-[#1B2430]">Growth by portfolio (USD)</h2>
          <div className="mt-5 space-y-4">
            {growthByPortfolio.map((row) => (
              <div key={row.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[13px] font-medium text-[#1B2430]">{row.name}</p>
                    <p className="shrink-0 text-[12px] text-[#8B93A1]">{row.rate}</p>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#F2F4F7]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                    />
                  </div>
                </div>
                <p className="text-[13px] font-semibold text-[#12B76A]">{row.growth}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex min-h-[324px] w-full flex-col gap-4 rounded-[12px] border border-[#E7E7E7] bg-white p-5 xl:w-[360px]">
          <h2 className="text-[14px] font-semibold text-[#1B2430]">Active vs matured</h2>
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-4">
            <StatusDonut />
            <ul className="space-y-2.5">
              {statusMix.map((item) => (
                <li key={item.label} className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="flex items-center gap-2 text-[#667085]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                  </span>
                  <span className="font-medium text-[#1B2430]">{item.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-[12px] border border-[#E7E7E7] bg-white">
        <div className="px-5 pt-5">
          <h2 className="text-[14px] font-semibold text-[#1B2430]">Upcoming maturities</h2>
        </div>
        <ul className="mt-2 divide-y divide-[#F2F4F7]">
          {upcoming.map((item) => (
            <li key={item.id}>
              <Link
                href={`/investments/${item.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-[#FAFBFD]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
                    <CalendarTickIcon />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[#1B2430]">
                      {item.name} · {item.id}
                    </p>
                    <p className={`mt-0.5 ${bottomTextClass}`}>
                      {item.date} · in {item.days} days
                    </p>
                  </div>
                </div>
                <div className="pl-12 text-right sm:pl-0">
                  <p className="text-[13px] font-semibold text-[#1B2430]">{item.projected}</p>
                  <p className={`mt-0.5 ${bottomTextClass}`}>projected</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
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
            About these figures
          </p>
          <p className={`mt-1 ${bottomTextClass}`}>
            NGN and USD are tracked in separate ledgers and never converted. Projected values are
            illustrative, using each portfolio&apos;s midpoint contract rate. Trading forex involves
            significant risk. Past performance is not a guarantee of future results.
          </p>
        </div>
      </div>
    </div>
  );
}
