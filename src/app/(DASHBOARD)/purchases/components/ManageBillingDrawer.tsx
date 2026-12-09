"use client";

import { useState } from "react";
import Link from "next/link";
import { PIcon } from "./icons";
import { Drawer } from "./Overlay";
import type { Subscription } from "./purchases-data";

const STATE_PILL: Record<Subscription["state"], { label: string; className: string }> = {
  active: { label: "Active", className: "bg-[#E7F6EC] text-[#16A34A]" },
  failed: { label: "Payment failed", className: "bg-[#FDECEC] text-[#DC2626]" },
  cancelled: { label: "Cancelled", className: "bg-[#F2F4F7] text-[#667085]" },
};

function money(amount: number, currency: "USD" | "NGN") {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export default function ManageBillingDrawer({
  sub,
  renewing,
  renewError,
  onClose,
  onRenew,
  onRequestCancel,
  escapeEnabled,
}: {
  sub: Subscription;
  renewing?: boolean;
  renewError?: string;
  onClose: () => void;
  onRenew: () => void;
  onRequestCancel: () => void;
  escapeEnabled: boolean;
}) {
  const [confirmRenew, setConfirmRenew] = useState(sub.state === "failed");
  const pill = STATE_PILL[sub.state];
  const summary =
    sub.state === "failed"
      ? `Period ended ${sub.failedOn}. Renew from wallet.`
      : sub.state === "cancelled"
        ? `No further charges · access until ${sub.accessUntil}`
        : `Next renewal ${sub.nextCharge}`;

  return (
    <Drawer
      label="Manage billing"
      title="Manage billing"
      subtitle={`${sub.tierName} · ${sub.id}`}
      onClose={onClose}
      escapeEnabled={escapeEnabled}
      footer={
        sub.state === "cancelled" ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E7EAF0] p-4">
            <div>
              <p className="text-[13px] font-medium text-[#1B2430]">Subscription cancelled</p>
              <p className="mt-0.5 text-[11px] text-[#8B93A1]">You keep access until {sub.accessUntil}.</p>
            </div>
            <Link href="/academy#mentorship" className="text-[12px] font-medium text-[#23406A] hover:underline">
              Rejoin
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#FCD5D5] p-4">
            <div>
              <p className="text-[13px] font-medium text-[#DC2626]">Cancel subscription</p>
              <p className="mt-0.5 text-[11px] text-[#8B93A1]">
                Keep access until {sub.accessUntil}. No further renewals.
              </p>
            </div>
            <button type="button" onClick={onRequestCancel} className="text-[12px] font-medium text-[#DC2626] hover:underline">
              Cancel
            </button>
          </div>
        )
      }
    >
      <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F9FB] p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#23406A] text-white">
            <PIcon name="people" size={20} />
          </span>
          <div>
            <p className="text-[14px] font-semibold text-[#1B2430]">
              {money(sub.amount, sub.currency)} / month
            </p>
            <p className="mt-0.5 text-[11px] text-[#8B93A1]">{summary}</p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${pill.className}`}>
          {pill.label}
        </span>
      </div>

      <p className="mt-6 text-[13px] font-semibold text-[#1B2430]">Payment method</p>
      <div className="mt-3 rounded-xl border border-[#E7EAF0] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
              <PIcon name="card" size={16} />
            </span>
            <div>
              <p className="text-[13px] font-medium text-[#1B2430]">{sub.paymentMethod}</p>
              <p className="mt-0.5 text-[11px] text-[#8B93A1]">
                Phase 1 renewals debit your {sub.currency} wallet only
              </p>
            </div>
          </div>
          <Link href="/wallet" className="text-[12px] font-medium text-[#23406A] hover:underline">
            Fund
          </Link>
        </div>

        {(sub.state === "failed" || confirmRenew) && sub.state !== "cancelled" ? (
          <div className="mt-4 space-y-3 border-t border-[#F2F4F7] pt-4">
            {sub.state === "failed" ? (
              <p className="rounded-lg bg-[#FDECEC] px-3 py-2 text-[11px] text-[#B42318]">
                Your period ended. Renew now from your {sub.currency} wallet to keep community access.
              </p>
            ) : null}
            {renewError ? <p className="text-[11px] text-[#DC2626]">{renewError}</p> : null}
            <button
              type="button"
              disabled={renewing}
              onClick={onRenew}
              className="w-full rounded-lg bg-[#23406A] px-3.5 py-2.5 text-[12px] font-medium text-white hover:bg-[#1B3354] disabled:bg-[#C3CAD5]"
            >
              {renewing ? "Renewing…" : `Renew ${money(sub.amount, sub.currency)} from wallet`}
            </button>
            {sub.state === "active" ? (
              <button
                type="button"
                onClick={() => setConfirmRenew(false)}
                className="w-full text-[12px] font-medium text-[#667085] hover:text-[#1B2430]"
              >
                Not now
              </button>
            ) : null}
          </div>
        ) : sub.state === "active" ? (
          <button
            type="button"
            onClick={() => setConfirmRenew(true)}
            className="mt-4 text-[12px] font-medium text-[#23406A] hover:underline"
          >
            Renew early
          </button>
        ) : null}
      </div>

      <p className="mt-6 text-[13px] font-semibold text-[#1B2430]">Billing history</p>
      <ul className="mt-2 divide-y divide-[#F2F4F7]">
        {sub.history.length === 0 ? (
          <li className="py-3.5 text-[12px] text-[#8B93A1]">No billing events yet.</li>
        ) : (
          sub.history.map((entry) => (
            <li key={`${entry.date}-${entry.status}`} className="flex items-center justify-between gap-3 py-3.5">
              <div>
                <p className="text-[13px] font-medium text-[#1B2430]">{entry.date}</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">
                  {money(sub.amount, sub.currency)} · {sub.paymentMethod}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  entry.status === "Paid" ? "bg-[#E7F6EC] text-[#16A34A]" : "bg-[#FDECEC] text-[#DC2626]"
                }`}
              >
                {entry.status}
              </span>
            </li>
          ))
        )}
      </ul>
    </Drawer>
  );
}
