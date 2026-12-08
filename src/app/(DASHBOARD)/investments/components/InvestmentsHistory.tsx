"use client";

import Link from "next/link";

const noteClass =
  "font-dm text-[12px] font-normal leading-[20px] tracking-[-0.02em] text-[#505050]";

/** Iconsax Linear: security-safe */
function SecuritySafeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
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
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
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
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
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

type HistoryRow = {
  id: string;
  name: string;
  meta: string;
  principal: string;
  released: string;
  growth: string;
  growthTone: "positive" | "forfeited";
  releasedOn: string;
  outcome: "matured" | "early";
  outcomeLabel: string;
  icon: "conservative" | "balanced" | "aggressive";
};

const rows: HistoryRow[] = [
  {
    id: "INV-21004",
    name: "Conservative Growth",
    meta: "INV-21004 · USD · 1 yr",
    principal: "$2,500.00",
    released: "$2,975.00",
    growth: "+$475.00",
    growthTone: "positive",
    releasedOn: "14 Oct 2025",
    outcome: "matured",
    outcomeLabel: "Matured · released",
    icon: "conservative",
  },
  {
    id: "INV-19860",
    name: "Balanced Growth",
    meta: "INV-19860 · NGN · 2 yrs",
    principal: "₦1,000,000.00",
    released: "₦1,000,000.00",
    growth: "₦0.00 (forfeited)",
    growthTone: "forfeited",
    releasedOn: "03 Jun 2025",
    outcome: "early",
    outcomeLabel: "Early exit · principal only",
    icon: "balanced",
  },
  {
    id: "INV-18022",
    name: "Aggressive Growth",
    meta: "INV-18022 · USD · 1 yr",
    principal: "$1,000.00",
    released: "$1,270.00",
    growth: "+$270.00",
    growthTone: "positive",
    releasedOn: "20 Jan 2025",
    outcome: "matured",
    outcomeLabel: "Matured · released",
    icon: "aggressive",
  },
];

function RowIcon({ name }: { name: HistoryRow["icon"] }) {
  if (name === "conservative") return <SecuritySafeIcon />;
  if (name === "balanced") return <Chart2Icon />;
  return <TrendUpIcon />;
}

export default function InvestmentsHistory() {
  return (
    <div className="flex flex-col gap-5">
      <div className="overflow-x-auto rounded-[10px] border border-[#E7E7E7] bg-white">
        <table className="w-full min-w-[860px] text-left text-[13px]">
          <thead className="border-b border-[#E7E7E7] bg-[#F2F4F7] text-[12px] font-medium text-[#667085]">
            <tr>
              <th className="px-5 py-3.5">Investment</th>
              <th className="px-4 py-3.5">Principal</th>
              <th className="px-4 py-3.5">Amount released</th>
              <th className="px-4 py-3.5">Growth</th>
              <th className="px-4 py-3.5">Released on</th>
              <th className="px-4 py-3.5">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2F4F7]">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-[#FAFBFD]">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EAECF0] text-[#2A446B]">
                      <RowIcon name={row.icon} />
                    </span>
                    <div>
                      <Link
                        href={`/investments/${row.id}`}
                        className="font-medium text-[#1B2430] hover:underline"
                      >
                        {row.name}
                      </Link>
                      <p className="text-[11px] text-[#8B93A1]">{row.meta}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 font-medium text-[#1B2430]">{row.principal}</td>
                <td className="px-4 py-4 font-medium text-[#1B2430]">{row.released}</td>
                <td
                  className={`px-4 py-4 font-medium ${
                    row.growthTone === "positive" ? "text-[#12B76A]" : "text-[#667085]"
                  }`}
                >
                  {row.growth}
                </td>
                <td className="px-4 py-4 font-medium text-[#1B2430]">{row.releasedOn}</td>
                <td className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      row.outcome === "matured"
                        ? "bg-[#E7F6EC] text-[#16A34A]"
                        : "bg-[#FEF0C7] text-[#B54708]"
                    }`}
                  >
                    {row.outcomeLabel}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-2.5 rounded-[10px] bg-[#F2F4F7] p-4">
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
          Matured investments return principal plus growth on the maturity date. Early exits return
          principal only, 90 days after notice. Each row has a downloadable receipt.
        </p>
      </div>
    </div>
  );
}
