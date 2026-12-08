"use client";

import Modal from "../../wallet/components/Modal";
import { formatMoney, type Currency } from "../../wallet/components/wallet-utils";
import type { Placement } from "../investments-data";

function formatVal(usd: number, currency: Currency) {
  return formatMoney(currency === "USD" ? usd : usd * 1580, currency);
}

/** Iconsax Linear: chart-2 */
function Chart2Icon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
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

function parseNoticeDate(label: string) {
  const parsed = Date.parse(label);
  return Number.isFinite(parsed) ? new Date(parsed) : new Date("2026-11-24");
}

function formatShort(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function CancelNoticeModal({
  placement,
  onClose,
  onConfirm,
}: {
  placement: Placement;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const currency = placement.currency;
  const noticeDateLabel = placement.noticeDate ?? "24 Nov 2026";
  const noticeStart = parseNoticeDate(noticeDateLabel);
  const noticeEnd = new Date();
  const noticeDays = Math.max(
    1,
    Math.round((noticeEnd.getTime() - noticeStart.getTime()) / (1000 * 60 * 60 * 24)),
  );

  const rows: { label: string; value: string; valueClass?: string }[] = [
    { label: "Status", value: "Notice given  →  Active" },
    {
      label: "Growth restored",
      value: `+${formatVal(placement.growthUsd, currency)}`,
      valueClass: "text-[#0F973D]",
    },
    { label: "Value today", value: formatVal(placement.currentUsd, currency) },
    { label: "Maturity date", value: `${placement.maturity} (unchanged)` },
    {
      label: "Projected at maturity",
      value: formatVal(placement.projectedMaturityUsd, currency),
    },
  ];

  return (
    <Modal label="Cancel your early-exit notice?" onClose={onClose} width="max-w-[520px]">
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[#E7F6EC] text-[#0F973D]">
            <Chart2Icon />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 className="text-[20px] font-semibold tracking-tight text-black">
              Cancel your early-exit notice?
            </h2>
            <p className="mt-1 text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
              {placement.name} · {placement.id}
            </p>
          </div>
        </div>

        <p className="text-[16px] leading-6 tracking-[-0.32px] text-[#505050]">
          Your investment goes back to Active and all growth is restored, as if you never gave
          notice. Growth for the days your notice was open is added back too.
        </p>

        <div className="rounded-[10px] bg-[#F9F9F9] px-4 py-4">
          <dl className="space-y-3 text-[14px] leading-5 tracking-[-0.28px]">
            {rows.map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-3">
                <dt className="text-[#6C6C6C]">{row.label}</dt>
                <dd className={`text-right font-medium ${row.valueClass ?? "text-black"}`}>
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
          Includes {noticeDays} day{noticeDays === 1 ? "" : "s"} of growth during the notice period
          ({formatShort(noticeStart)} – {formatShort(noticeEnd)}).
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border-[1.5px] border-[#E7E7E7] bg-white px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-black transition-colors hover:bg-[#F9F9F9]"
          >
            Keep notice
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-[#2A446B] px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-white transition-colors hover:bg-[#1F3454]"
          >
            Cancel notice
          </button>
        </div>
      </div>
    </Modal>
  );
}
