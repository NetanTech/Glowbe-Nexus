"use client";

import Link from "next/link";
import { useState } from "react";
import { PIcon } from "./icons";
import { Drawer } from "./Overlay";
import {
  MASKED_EMAIL,
  STATUS_STYLE,
  formatAmount,
  type Purchase,
} from "./purchases-data";

function downloadReceipt(item: Purchase) {
  const lines = [
    "Glowbe Nexus Limited",
    `Order ${item.id}`,
    "",
    `Item: ${item.title} (${item.badge})`,
    `Plan: ${item.plan}`,
    `Amount paid: ${formatAmount(item.amount, item.currency)} (${item.currency})`,
    `Paid with: ${item.paidWith}`,
    `Purchased: ${item.purchasedAt}`,
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${item.id}-receipt.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function PurchaseDetailsDrawer({
  item,
  onClose,
  onRenew,
}: {
  item: Purchase;
  onClose: () => void;
  onRenew: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [resent, setResent] = useState(false);
  const expired = item.status === "Expired";
  const delivering = item.status === "Delivering link";

  function copy() {
    navigator.clipboard?.writeText(item.url).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const rows: [string, string][] = [
    ["Order reference", item.id],
    ["Plan", item.plan],
    ["Amount paid", `${formatAmount(item.amount, item.currency)} (${item.currency})`],
    ["Paid with", item.paidWith],
    ["Purchased", item.purchasedAt],
  ];
  if (item.accessEnds) rows.push([expired ? "Access ended" : "Access ends", item.accessEnds]);
  rows.push(["Link delivered", item.linkDeliveredAt ?? "Pending"]);

  return (
    <Drawer
      label="Purchase details"
      title="Purchase details"
      onClose={onClose}
      footer={
        <>
          <p className="text-[11px] leading-relaxed text-[#8B93A1]">
            Course materials are for educational purposes only and do not guarantee trading profits or investment
            returns.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link
              href="/support"
              className="flex items-center justify-center rounded-lg border border-[#E7EAF0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
            >
              Get help
            </Link>
            <button
              type="button"
              onClick={() => downloadReceipt(item)}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
            >
              <PIcon name="download" size={15} />
              Download receipt
            </button>
          </div>
        </>
      }
    >
      <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F9FB] p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#23406A] text-white">
            <PIcon name={item.icon} size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-[#1B2430]">{item.title}</p>
            <p className="mt-0.5 truncate text-[11px] text-[#8B93A1]">
              {item.badge} · {item.plan}
            </p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[item.status]}`}>
          {item.status}
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-[#E7EAF0] p-4">
        <p className="flex items-center gap-2 text-[12px] font-semibold text-[#1B2430]">
          <PIcon name="link" size={14} />
          Your access link
        </p>

        {delivering ? (
          <div className="mt-3 flex items-start gap-3 rounded-lg bg-[#F2F4F7] px-3.5 py-3">
            <span className="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#23406A] border-t-transparent" aria-hidden />
            <p className="text-[11px] text-[#667085]">
              Payment confirmed. Your {item.linkLabel} link will appear here and in your email shortly.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#F2F4F7] px-3.5 py-2.5">
              <p className={`min-w-0 flex-1 truncate text-[12px] ${expired ? "text-[#8B93A1] line-through" : "text-[#344054]"}`}>
                {item.url}
              </p>
              {!expired && (
                <button type="button" onClick={copy} aria-label="Copy link" className="shrink-0 text-[#475467] hover:text-[#1B2430]">
                  <PIcon name={copied ? "checkCircle" : "copy"} size={15} />
                </button>
              )}
            </div>

            {!expired && (
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#23406A] px-3 py-2.5 text-[12px] font-medium text-white hover:bg-[#1B3354]"
                >
                  <PIcon name="external" size={14} />
                  Open in {item.linkHost}
                </a>
                <button
                  type="button"
                  onClick={() => setResent(true)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3 py-2.5 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
                >
                  <PIcon name={resent ? "checkCircle" : "send"} size={14} />
                  {resent ? "Email sent" : "Resend to email"}
                </button>
              </div>
            )}

            <p className="mt-3 text-[11px] leading-relaxed text-[#8B93A1]">
              {expired
                ? "Your access period ended. Renew to unlock this link again."
                : `Last sent to ${MASKED_EMAIL} on ${item.linkDeliveredAt}. If our team updates the folder, this link always points to the latest version.`}
            </p>
          </>
        )}
      </div>

      {(item.expiringInDays !== undefined || expired) && item.renewal ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#FEF4E2] p-4">
          <div className="flex min-w-0 items-start gap-3">
            <PIcon name="clock" size={18} className="mt-0.5 shrink-0 text-[#D97706]" />
            <div>
              <p className="text-[13px] font-semibold text-[#B45309]">
                {expired ? "Access has ended" : `Access ends in ${item.expiringInDays} days`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#B45309]">
                {item.accessEnds}. {item.renewal}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRenew}
            className="shrink-0 rounded-lg bg-[#23406A] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#1B3354]"
          >
            Renew
          </button>
        </div>
      ) : null}

      <div className="mt-6">
        <p className="text-[13px] font-semibold text-[#1B2430]">Order details</p>
        <dl className="mt-3 space-y-3 text-[12px]">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-[#667085]">{label}</dt>
              <dd className="text-right font-medium text-[#1B2430]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Drawer>
  );
}
