"use client";

import { PIcon } from "./icons";
import { Dialog } from "./Overlay";
import type { Subscription } from "./purchases-data";

export default function CancelSubscriptionModal({
  sub,
  onKeep,
  onConfirm,
}: {
  sub: Subscription;
  onKeep: () => void;
  onConfirm: () => void;
}) {
  const rows: [string, string][] = [
    ["Access until", sub.accessUntil],
    ["Next charge", "None"],
    ["After that", "Link stays listed here, marked inactive"],
  ];

  return (
    <Dialog label={`Cancel ${sub.tierName}`} onClose={onKeep}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
          <PIcon name="people" size={18} />
        </span>
        <div>
          <h2 className="text-[16px] font-semibold text-[#1B2430]">Cancel {sub.tierName}?</h2>
          <p className="mt-0.5 text-[11px] text-[#8B93A1]">
            {sub.currency === "USD" ? "$" : "₦"}
            {sub.amount.toFixed(2)} / month · {sub.id}
          </p>
        </div>
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-[#475467]">
        You won&apos;t be charged again. You&apos;ll keep your community access until the end of the period
        you&apos;ve already paid for.
      </p>

      <dl className="mt-4 space-y-2.5 rounded-xl bg-[#F8F9FB] p-4 text-[12px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-[#667085]">{label}</dt>
            <dd className="text-right font-medium text-[#1B2430]">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 flex gap-2 rounded-xl bg-[#F8F9FB] p-3 text-[11px] leading-relaxed text-[#667085]">
        <PIcon name="info" size={14} className="mt-px shrink-0" />
        You can rejoin any time from the Academy. Mentorship is for educational purposes only and doesn&apos;t
        guarantee trading profits.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onKeep}
          className="rounded-lg border border-[#E7EAF0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
        >
          Keep subscription
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#1B3354]"
        >
          Cancel subscription
        </button>
      </div>
    </Dialog>
  );
}
