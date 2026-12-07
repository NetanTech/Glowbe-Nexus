"use client";

import { useState, type FormEvent } from "react";
import { PIcon } from "./icons";
import { Drawer } from "./Overlay";
import type { Subscription } from "./purchases-data";

const STATE_PILL: Record<Subscription["state"], { label: string; className: string }> = {
  active: { label: "Active", className: "bg-[#E7F6EC] text-[#16A34A]" },
  failed: { label: "Payment failed", className: "bg-[#FDECEC] text-[#DC2626]" },
  cancelled: { label: "Cancelled", className: "bg-[#F2F4F7] text-[#667085]" },
};

function detectBrand(digits: string) {
  if (digits.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "Amex";
  return "Card";
}

export default function ManageBillingDrawer({
  sub,
  onClose,
  onUpdateCard,
  onRequestCancel,
  onResume,
  escapeEnabled,
}: {
  sub: Subscription;
  onClose: () => void;
  onUpdateCard: (card: Subscription["card"]) => void;
  onRequestCancel: () => void;
  onResume: () => void;
  escapeEnabled: boolean;
}) {
  const [editing, setEditing] = useState(sub.state === "failed");
  const [number, setNumber] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState("");

  const pill = STATE_PILL[sub.state];
  const cardLabel = `${sub.card.brand} •••• ${sub.card.last4}`;
  const summary =
    sub.state === "failed"
      ? `Declined ${sub.failedOn} · retry ${sub.retryOn}`
      : sub.state === "cancelled"
        ? `No further charges · access until ${sub.accessUntil}`
        : `Next charge ${sub.nextCharge}`;

  function saveCard(e: FormEvent) {
    e.preventDefault();
    const digits = number.replace(/\D/g, "");
    if (digits.length < 12 || digits.length > 19) return setError("Enter a valid card number.");
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) return setError("Use MM/YY for the expiry date.");
    if (!/^\d{3,4}$/.test(cvc)) return setError("Enter the 3 or 4 digit security code.");
    setError("");
    onUpdateCard({ brand: detectBrand(digits), last4: digits.slice(-4), exp });
    setEditing(false);
    setNumber("");
    setExp("");
    setCvc("");
  }

  const input =
    "w-full rounded-lg border border-[#E7EAF0] bg-white px-3 py-2 text-[12px] text-[#1B2430] outline-none placeholder:text-[#98A2B3] focus:border-[#23406A]";

  return (
    <Drawer
      label="Manage billing"
      title="Manage billing"
      subtitle={`Group Mentorship · ${sub.id}`}
      onClose={onClose}
      escapeEnabled={escapeEnabled}
      footer={
        sub.state === "cancelled" ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E7EAF0] p-4">
            <div>
              <p className="text-[13px] font-medium text-[#1B2430]">Subscription cancelled</p>
              <p className="mt-0.5 text-[11px] text-[#8B93A1]">You keep access until {sub.accessUntil}.</p>
            </div>
            <button type="button" onClick={onResume} className="text-[12px] font-medium text-[#23406A] hover:underline">
              Resume
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#FCD5D5] p-4">
            <div>
              <p className="text-[13px] font-medium text-[#DC2626]">Cancel subscription</p>
              <p className="mt-0.5 text-[11px] text-[#8B93A1]">
                Keep access until {sub.accessUntil}. No further charges.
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
            <p className="text-[14px] font-semibold text-[#1B2430]">${sub.amount.toFixed(2)} / month</p>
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
              <p className="text-[13px] font-medium text-[#1B2430]">{cardLabel}</p>
              <p className="mt-0.5 text-[11px] text-[#8B93A1]">Expires {sub.card.exp} · charged in USD via Stripe</p>
            </div>
          </div>
          {!editing && (
            <button type="button" onClick={() => setEditing(true)} className="text-[12px] font-medium text-[#23406A] hover:underline">
              Change
            </button>
          )}
        </div>

        {editing && (
          <form onSubmit={saveCard} className="mt-4 space-y-3 border-t border-[#F2F4F7] pt-4">
            {sub.state === "failed" && (
              <p className="rounded-lg bg-[#FDECEC] px-3 py-2 text-[11px] text-[#B42318]">
                Your {cardLabel} was declined. Add a new card and we&apos;ll retry the {sub.history[0]?.date} charge.
              </p>
            )}
            <input
              value={number}
              onChange={(e) => setNumber(e.target.value.replace(/[^\d ]/g, "").slice(0, 23))}
              placeholder="Card number"
              inputMode="numeric"
              autoComplete="cc-number"
              className={input}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={exp}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setExp(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                }}
                placeholder="MM/YY"
                inputMode="numeric"
                autoComplete="cc-exp"
                className={input}
              />
              <input
                value={cvc}
                onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="CVC"
                inputMode="numeric"
                autoComplete="cc-csc"
                className={input}
              />
            </div>
            {error && <p className="text-[11px] text-[#DC2626]">{error}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setError("");
                }}
                className="rounded-lg border border-[#E7EAF0] px-3.5 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#23406A] px-3.5 py-2 text-[12px] font-medium text-white hover:bg-[#1B3354]">
                {sub.state === "failed" ? "Save and retry payment" : "Save card"}
              </button>
            </div>
          </form>
        )}
      </div>

      <p className="mt-6 text-[13px] font-semibold text-[#1B2430]">Billing history</p>
      <ul className="mt-2 divide-y divide-[#F2F4F7]">
        {sub.history.map((entry) => (
          <li key={entry.date} className="flex items-center justify-between gap-3 py-3.5">
            <div>
              <p className="text-[13px] font-medium text-[#1B2430]">{entry.date}</p>
              <p className="mt-0.5 text-[11px] text-[#8B93A1]">
                ${sub.amount.toFixed(2)} · {cardLabel}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  entry.status === "Paid" ? "bg-[#E7F6EC] text-[#16A34A]" : "bg-[#FDECEC] text-[#DC2626]"
                }`}
              >
                {entry.status}
              </span>
              <button type="button" aria-label={`Download receipt for ${entry.date}`} className="text-[#475467] hover:text-[#1B2430]">
                <PIcon name="download" size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
