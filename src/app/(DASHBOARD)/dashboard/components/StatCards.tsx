"use client";

import { useState, type ReactNode } from "react";
import {
  BagIcon,
  EyesIcon,
  EyesSlashIcon,
  NigeraiFlagIcon,
  UsaFlagIcon,
} from "../../../../../public/svgs/svg";

export type StatCard = {
  label: string;
  value: string;
  naira: string;
  change: string;
  up: boolean;
  note: string;
  icon: "flags" | "bag";
};

const defaultStats: StatCard[] = [
  {
    label: "Total Amount",
    value: "$36,813.28",
    naira: "₦42,636,194.81",
    change: "10% (+$1,485)",
    up: true,
    note: "Vs last month",
    icon: "flags",
  },
  {
    label: "Total Investment",
    value: "$89,524.93",
    naira: "₦42,636,194.81",
    change: "4.9% (-$805)",
    up: false,
    note: "Vs last month",
    icon: "flags",
  },
  {
    label: "Accrued Growth",
    value: "$5,753.90",
    naira: "₦42,636,194.81",
    change: "4.9% (-$805)",
    up: false,
    note: "Investment interest · 8% p.a",
    icon: "flags",
  },
  {
    label: "Total Purchases",
    value: "0",
    naira: "",
    change: "0",
    up: true,
    note: "Vs last month",
    icon: "bag",
  },
];

function DualFlags() {
  return (
    <span className="relative inline-flex h-[22px] w-[34px] shrink-0 items-center" aria-hidden>
      <span className="absolute left-0 z-[1] overflow-hidden rounded-full border-2 border-white shadow-sm">
        <NigeraiFlagIcon size={20} />
      </span>
      <span className="absolute left-[12px] z-[2] overflow-hidden rounded-full border-2 border-white shadow-sm">
        <UsaFlagIcon size={20} />
      </span>
    </span>
  );
}

function CardIcon({ kind }: { kind: StatCard["icon"] }): ReactNode {
  return kind === "bag" ? <BagIcon size={20} /> : <DualFlags />;
}

export default function StatCards({ stats = defaultStats }: { stats?: StatCard[] }) {
  const [hidden, setHidden] = useState<Record<string, boolean>>({});

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const masked = hidden[stat.label];
        return (
          <article
            key={stat.label}
            className="flex min-h-[168px] flex-col rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-[13px] font-medium text-[#667085]">
                <CardIcon kind={stat.icon} />
                {stat.label}
              </p>
              {stat.naira ? (
                <button
                  type="button"
                  aria-label={masked ? "Show amount" : "Hide amount"}
                  className="rounded-md p-1 text-[#6C6C6C] hover:bg-[#F2F4F7]"
                  onClick={() =>
                    setHidden((current) => ({ ...current, [stat.label]: !current[stat.label] }))
                  }
                >
                  {masked ? <EyesSlashIcon size={18} /> : <EyesIcon size={18} />}
                </button>
              ) : null}
            </div>

            <p className="mt-5 text-[24px] font-semibold tracking-tight text-[#101828]">
              {masked ? "••••••" : stat.value}
            </p>
            <p className={`mt-1 text-[13px] ${stat.naira ? "text-[#98A2B3]" : "invisible"}`}>
              {stat.naira ? (masked ? "••••" : `≈ ${stat.naira}`) : "·"}
            </p>

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F2F4F7] pt-3 text-[12px]">
              <span className={stat.up ? "font-semibold text-[#12B76A]" : "font-semibold text-[#F04438]"}>
                {stat.up ? "↑" : "↓"} {stat.change}
              </span>
              <span className="text-right text-[#98A2B3]">{stat.note}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
}
