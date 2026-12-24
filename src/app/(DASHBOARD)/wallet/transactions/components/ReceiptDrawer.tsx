"use client";

import { useEffect, useState } from "react";
import { Icon } from "../../components/icons";
import {
  downloadFile,
  formatMoney,
  type Currency,
} from "../../components/wallet-utils";
import { formatTxDate, type WalletTx } from "./transactions-data";
import { getUsdNgnRate } from "@/src/lib/display-currency";

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 text-[12px]">
      <span className="text-[#667085]">{label}</span>
      <span className={`text-right text-[#1B2430] ${strong ? "font-semibold" : "font-medium"}`}>
        {value}
      </span>
    </div>
  );
}

export default function ReceiptDrawer({
  tx,
  currency,
  onClose,
}: {
  tx: WalletTx;
  currency: Currency;
  onClose: () => void;
}) {
  const [emailed, setEmailed] = useState(false);
  const receiptNo = `RCT-2026-${tx.reference.replace(/\D/g, "").padEnd(6, "0").slice(0, 6)}`;
  const amount = Math.abs(tx.amount);
  const total = amount + tx.fee;
  const credit = tx.amount > 0;
  const settled = tx.status === "Successful" || tx.status === "Paid";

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

  function downloadReceipt() {
    const lines = [
      "Glowbe Nexus Limited",
      `Receipt ${receiptNo}`,
      `Date: ${formatTxDate(tx.date)} WAT`,
      "",
      `Description: ${tx.title}`,
      `Reference: ${tx.reference}`,
      `Payment: ${tx.method}`,
      `Amount: ${formatMoney(amount, currency)}`,
      `Fee: ${formatMoney(tx.fee, currency)}`,
      `Total: ${formatMoney(total, currency)}`,
      `Status: ${tx.status}`,
    ];
    downloadFile(`${receiptNo}.txt`, lines.join("\n"));
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/40"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Receipt"
        className="flex h-full w-full max-w-[460px] flex-col bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
          <div>
            <h2 className="text-[18px] font-semibold tracking-tight text-[#1B2430]">Receipt</h2>
            <p className="mt-1 text-[12px] text-[#8B93A1]">
              {tx.reference} · {tx.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="rounded-lg p-1 text-[#1B2430] hover:bg-[#F2F4F7]"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="rounded-xl border border-[#ECEEF2] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[16px] font-semibold text-[#23406A]">Glowbe Nexus</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">Glowbe Nexus Limited</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium tracking-[0.12em] text-[#8B93A1]">RECEIPT</p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#1B2430]">No. {receiptNo}</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">{formatTxDate(tx.date)} WAT</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#F2F4F7] pt-5 text-[12px]">
              <div>
                <p className="text-[11px] text-[#8B93A1]">Billed to</p>
                <p className="mt-1 font-semibold text-[#1B2430]">John Doe</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">john.doe@gmail.com</p>
              </div>
              <div>
                <p className="text-[11px] text-[#8B93A1]">Payment</p>
                <p className="mt-1 font-semibold text-[#1B2430]">{tx.method}</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">{tx.processor}</p>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg border border-[#ECEEF2]">
              <div className="flex justify-between bg-[#FAFBFD] px-4 py-2.5 text-[11px] text-[#667085]">
                <span>Description</span>
                <span>Amount</span>
              </div>
              <div className="flex items-start justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#1B2430]">
                    {currency} {tx.title.toLowerCase()}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#8B93A1]">
                    Ref {tx.reference} · Gateway ref {tx.gatewayRef}
                  </p>
                </div>
                <p className="shrink-0 text-[13px] font-semibold text-[#1B2430]">
                  {formatMoney(amount, currency)}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <Row label="Fee" value={formatMoney(tx.fee, currency)} />
              <Row label={`Total ${credit ? "charged" : "debited"} (${currency}, exact)`} value={formatMoney(total, currency)} strong />
              <Row
                label="Display rate at payment"
                value={`1 USD = ₦${getUsdNgnRate().toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
              />
            </div>

            <p
              className={`mt-4 flex items-center gap-2 text-[11px] font-medium ${
                settled ? "text-[#16A34A]" : tx.status === "Failed" ? "text-[#DC2626]" : "text-[#D97706]"
              }`}
            >
              <Icon name={settled ? "checkCircle" : tx.status === "Failed" ? "info" : "clock"} size={14} />
              {settled
                ? `${tx.status === "Paid" ? "Paid out" : "Paid"} · Wallet ${credit ? "credited" : "debited"} ${formatTxDate(tx.date)}`
                : tx.status === "Failed"
                  ? "Payment failed · No funds were moved"
                  : "Under review · We will notify you when this is processed"}
            </p>

            <p className="mt-5 border-t border-[#F2F4F7] pt-4 text-[11px] leading-relaxed text-[#8B93A1]">
              This receipt confirms a payment to your Glowbe Nexus wallet. Questions?
              support@glowbenexus.com · 19 Iroko Estate, Isheri, Lagos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-[#ECEEF2] px-6 py-4">
          <button
            type="button"
            onClick={() => setEmailed(true)}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            <Icon name={emailed ? "check" : "share"} size={15} />
            {emailed ? "Sent to email" : "Email to me"}
          </button>
          <button
            type="button"
            onClick={downloadReceipt}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#1B3354]"
          >
            <Icon name="download" size={15} />
            Download receipt
          </button>
        </div>
      </aside>
    </div>
  );
}
