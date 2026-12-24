"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { formatMoney, type Currency } from "../../wallet/components/wallet-utils";
import { useDisplayCurrency } from "@/src/lib/use-display-currency";

const noteClass =
  "font-dm text-[12px] font-normal leading-[20px] tracking-[-0.02em] text-[#505050]";

const TENURES = [1, 2, 3, 4, 5] as const;

/** Iconsax Linear: security-safe */
function SecuritySafeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M17.425 9.267c0 4.075-2.958 7.891-7 9.008a2.2 2.2 0 0 1-1.1 0c-4.042-1.117-7-4.933-7-9.008V5.608c0-.683.517-1.458 1.158-1.716l4.642-1.9c1.042-.425 2.217-.425 3.258 0l4.642 1.9c.633.258 1.158 1.033 1.158 1.716l-.008 3.659Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.667 8.75a1.667 1.667 0 1 1-3.334 0 1.667 1.667 0 0 1 3.334 0ZM10 10.417V12.917"
        stroke="currentColor"
        strokeWidth="1.25"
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

type Portfolio = {
  id: "conservative" | "balanced" | "aggressive";
  name: string;
  shortName: string;
  description: string;
  range: string;
  rate: number;
  risk: string;
  bestFor: string;
  icon: ReactNode;
};

const PORTFOLIOS: Portfolio[] = [
  {
    id: "conservative",
    name: "Conservative Growth",
    shortName: "Conservative",
    description: "Capital-focused allocation for steadier, long-term growth.",
    range: "18–20% p.a.",
    rate: 19,
    risk: "Lower",
    bestFor: "Investors who prefer stability",
    icon: <SecuritySafeIcon />,
  },
  {
    id: "balanced",
    name: "Balanced Growth",
    shortName: "Balanced",
    description: "A mix of stability and growth for medium-risk investors.",
    range: "20–24% p.a.",
    rate: 22,
    risk: "Moderate",
    bestFor: "Investors comfortable with some ups and downs",
    icon: <Chart2Icon />,
  },
  {
    id: "aggressive",
    name: "Aggressive Growth",
    shortName: "Aggressive",
    description: "Growth-focused allocation for investors comfortable with volatility.",
    range: "24–30% p.a.",
    rate: 27,
    risk: "Higher",
    bestFor: "Long-term investors who accept more risk",
    icon: <TrendUpIcon />,
  },
];

function parseAmount(raw: string) {
  const value = Number(raw.replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

export default function InvestmentsPortfolios() {
  const { currency: displayCurrency } = useDisplayCurrency();
  const [currency, setCurrency] = useState<Currency>("USD");
  const [amountText, setAmountText] = useState("10000.00");
  const [amountFocused, setAmountFocused] = useState(false);
  const [tenure, setTenure] = useState<(typeof TENURES)[number]>(3);

  useEffect(() => {
    setCurrency(displayCurrency);
  }, [displayCurrency]);

  const principal = parseAmount(amountText);
  const amountDisplay =
    amountFocused || principal <= 0
      ? amountText
      : principal.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

  const projections = useMemo(
    () =>
      PORTFOLIOS.map((portfolio) => ({
        ...portfolio,
        values: TENURES.map((year) => principal * Math.pow(1 + portfolio.rate / 100, year)),
      })),
    [principal],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-3">
        {PORTFOLIOS.map((portfolio) => (
          <article
            key={portfolio.id}
            className="flex flex-col gap-3.5 rounded-[12px] border border-[#E7E7E7] bg-white p-5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EAECF0] text-[#2A446B]">
              {portfolio.icon}
            </span>

            <h2 className="font-dm text-[16px] font-semibold leading-6 tracking-[-0.02em] text-black">
              {portfolio.name}
            </h2>
            <p className="font-dm text-[14px] font-normal leading-5 tracking-[-0.02em] text-[#6C6C6C]">
              {portfolio.description}
            </p>

            <dl className="flex flex-col gap-3.5">
              {[
                ["Target range", portfolio.range],
                ["Contract rate", `${portfolio.rate}% p.a.`],
                ["Compounding", "Annual"],
                ["Tenures", "1–5 years"],
                ["Minimum", "$500 · ₦750,000"],
                ["Risk level", portfolio.risk],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 font-dm text-[14px] leading-5 tracking-[-0.02em]"
                >
                  <dt className="font-normal text-[#6C6C6C]">{label}</dt>
                  <dd className="font-medium text-[#242424]">{value}</dd>
                </div>
              ))}
            </dl>

            <p className={noteClass}>Best for: {portfolio.bestFor}</p>

            <Link
              href="/investments/new"
              className="inline-flex w-full items-center justify-center rounded-lg border border-[#E7E7E7] bg-white px-4 py-2 font-dm text-[14px] font-medium leading-5 tracking-[-0.02em] text-black transition-colors hover:bg-[#F8F9FB]"
            >
              Invest in {portfolio.shortName}
            </Link>
          </article>
        ))}
      </div>

      <section className="rounded-[12px] border border-[#E7E7E7] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold text-[#1B2430]">Growth projection calculator</h2>
          <span className="inline-flex items-center rounded-full bg-[#F2F4F7] px-2.5 py-1 font-dm text-[12px] font-normal leading-5 tracking-[-0.02em] text-[#505050]">
            Illustrative
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label className="w-full max-w-[280px]">
            <span className="text-[12px] font-medium text-[#1B2430]">Amount</span>
            <div className="mt-2 flex h-11 items-center rounded-lg border border-[#D0D5DD] px-3.5 text-black">
              <span className="mr-1 text-[14px] font-bold">{currency === "USD" ? "$" : "₦"}</span>
              <input
                type="text"
                inputMode="decimal"
                value={amountDisplay}
                onChange={(e) => setAmountText(e.target.value.replace(/[^\d.]/g, ""))}
                onFocus={() => {
                  setAmountFocused(true);
                  if (principal > 0) setAmountText(String(principal));
                }}
                onBlur={() => {
                  setAmountFocused(false);
                  if (principal > 0) setAmountText(principal.toFixed(2));
                }}
                className="w-full bg-transparent text-[14px] font-bold text-black outline-none"
                aria-label="Projection amount"
              />
            </div>
          </label>

          <div className="flex h-11 items-center rounded-full bg-[#F2F4F7] p-1">
            {(["USD", "NGN"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`h-9 rounded-full px-4 text-[13px] font-medium transition-colors ${
                  currency === c ? "bg-white text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex h-11 flex-wrap items-center rounded-full bg-[#F2F4F7] p-1">
            {TENURES.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setTenure(year)}
                className={`h-9 rounded-full px-3.5 text-[13px] font-medium transition-colors ${
                  tenure === year ? "bg-white text-[#1B2430] shadow-sm" : "text-[#8B93A1]"
                }`}
              >
                {year} yr
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-[10px] border border-[#E7E7E7]">
          <table className="w-full min-w-[720px] border-collapse text-[13px]">
            <thead className="bg-[#F2F4F7] text-[12px] text-[#667085]">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Portfolio</th>
                {TENURES.map((year) => (
                  <th key={year} className="px-3 py-3 text-right font-medium">
                    {year} {year === 1 ? "year" : "years"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white">
              {projections.map((row) => (
                <tr key={row.id} className="border-t border-[#E7E7E7]">
                  <td className="px-4 py-3.5 text-left font-medium text-[#1B2430]">
                    {row.shortName} ({row.rate}%)
                  </td>
                  {row.values.map((value, index) => {
                    const year = TENURES[index];
                    const selected = year === tenure;
                    return (
                      <td
                        key={year}
                        className="px-3 py-3.5 text-right font-semibold tabular-nums text-[#1B2430]"
                      >
                        {selected ? (
                          <span className="inline-block rounded-md bg-[#EEF2F7] px-2.5 py-1 text-[#23406A]">
                            {formatMoney(value, currency)}
                          </span>
                        ) : (
                          formatMoney(value, currency)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-start gap-2.5">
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
          <p className={noteClass}>
            The figures are illustrative projections prepared using annual compounding rates
            corresponding to the midpoint of each portfolio&apos;s target annual growth objective, to
            demonstrate the potential effect of long-term growth. Trading forex involves significant
            risk. Past performance is not a guarantee of future results.
          </p>
        </div>
      </section>
    </div>
  );
}
