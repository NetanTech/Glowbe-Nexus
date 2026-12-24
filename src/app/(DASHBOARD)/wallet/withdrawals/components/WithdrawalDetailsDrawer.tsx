"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Icon } from "../../components/icons";
import { formatMoney, type Currency } from "../../components/wallet-utils";
import { getUsdNgnRate } from "@/src/lib/display-currency";

export type WithdrawalStatus = "Under review" | "Approved" | "Processing" | "Paid" | "Rejected" | "Cancelled";

export type WithdrawalDetail = {
  reference: string;
  amountUsd: number;
  destination: string;
  destinationLong: string;
  requested: string;
  reviewed?: string;
  returnedAt?: string;
  status: WithdrawalStatus;
  rejectReason?: string;
};

const STATUS_STYLE: Record<WithdrawalStatus, string> = {
  "Under review": "bg-[#FEF4E2] text-[#D97706]",
  Approved: "bg-[#EAF1FB] text-[#23406A]",
  Processing: "bg-[#EAF1FB] text-[#23406A]",
  Paid: "bg-[#E7F6EC] text-[#16A34A]",
  Rejected: "bg-[#FDECEC] text-[#DC2626]",
  Cancelled: "bg-[#F2F4F7] text-[#667085]",
};

export default function WithdrawalDetailsDrawer({
  item,
  currency,
  onClose,
  onCancel,
}: {
  item: WithdrawalDetail;
  currency: Currency;
  onClose: () => void;
  onCancel?: () => void;
}) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const amount = formatMoney(
    currency === "USD" ? item.amountUsd : item.amountUsd * getUsdNgnRate(),
    currency,
  );

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/40" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Withdrawal details"
        className="flex h-full w-full max-w-[420px] flex-col bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-[#E7EAF0] px-5 py-4">
          <div>
            <p className="text-[12px] text-[#8B93A1]">Withdrawal details</p>
            <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-[#1B2430]">{amount}</h2>
            <p className="mt-1 text-[12px] text-[#667085]">To {item.destinationLong}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 hover:bg-[#F2F4F7]">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLE[item.status]}`}>
            {item.status}
          </span>

          {item.status === "Rejected" && item.rejectReason && (
            <div className="rounded-xl bg-[#FDECEC] px-3.5 py-3 text-[12px] leading-relaxed text-[#B42318]">
              {item.rejectReason}
            </div>
          )}

          {item.status === "Rejected" && (
            <div className="rounded-xl bg-[#E7F6EC] px-3.5 py-3 text-[12px] leading-relaxed text-[#027A48]">
              {amount} has been returned to your available USD balance.
            </div>
          )}

          <dl className="space-y-3 rounded-xl border border-[#E7EAF0] p-4 text-[12px]">
            <div className="flex justify-between gap-3">
              <dt className="text-[#8B93A1]">Reference</dt>
              <dd className="font-medium text-[#1B2430]">{item.reference}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#8B93A1]">Requested</dt>
              <dd className="font-medium text-[#1B2430]">{item.requested}</dd>
            </div>
            {item.reviewed && (
              <div className="flex justify-between gap-3">
                <dt className="text-[#8B93A1]">Reviewed</dt>
                <dd className="font-medium text-[#1B2430]">{item.reviewed}</dd>
              </div>
            )}
            {item.returnedAt && (
              <div className="flex justify-between gap-3">
                <dt className="text-[#8B93A1]">Returned to balance</dt>
                <dd className="font-medium text-[#1B2430]">{item.returnedAt}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="space-y-3 border-t border-[#E7EAF0] px-5 py-4">
          {item.status === "Under review" && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="w-full rounded-lg border border-[#E7EAF0] bg-white px-4 py-3 text-[14px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
            >
              Cancel withdrawal
            </button>
          )}
          {item.status === "Rejected" && (
            <div className="flex gap-3">
              <Link
                href="/support"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-4 py-3 text-[14px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
              >
                <Icon name="chat" size={15} />
                Contact support
              </Link>
              <Link
                href="/settings"
                className="flex flex-1 items-center justify-center rounded-lg bg-[#23406A] px-4 py-3 text-[14px] font-medium text-white hover:bg-[#1B3354]"
              >
                Update payout account
              </Link>
            </div>
          )}
          {item.status !== "Rejected" && item.status !== "Under review" && (
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-[#23406A] px-4 py-3 text-[14px] font-medium text-white hover:bg-[#1B3354]"
            >
              Close
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
