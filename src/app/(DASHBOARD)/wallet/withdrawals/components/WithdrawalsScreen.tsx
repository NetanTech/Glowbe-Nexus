"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "../../components/icons";
import CurrencyToggle from "../../components/CurrencyToggle";
import WithdrawModal from "../../components/WithdrawModal";
import { useWallet } from "../../components/WalletContext";
import { convert, formatMoney } from "../../components/wallet-utils";
import Modal, { DetailsBox, InfoRow, ModalHeader, btnPrimary, btnSecondary } from "../../components/Modal";
import WithdrawalDetailsDrawer, {
  type WithdrawalDetail,
  type WithdrawalStatus,
} from "./WithdrawalDetailsDrawer";

type Withdrawal = WithdrawalDetail;

const WITHDRAWALS: Withdrawal[] = [
  {
    reference: "WDR-55K90T2A",
    amountUsd: 1500,
    destination: "Chase •••• 6620",
    destinationLong: "Chase Bank **** 6620",
    requested: "24 Nov 2026, 15:06 WAT",
    status: "Under review",
  },
  {
    reference: "WDR-41C77P0B",
    amountUsd: 3000,
    destination: "PayPal · i•••••i@gmail.com",
    destinationLong: "PayPal · i•••••i@gmail.com",
    requested: "12 Oct 2026, 10:02 WAT",
    reviewed: "12 Oct 2026, 18:40 WAT",
    status: "Paid",
  },
  {
    reference: "WDR-39A11K8D",
    amountUsd: 1500,
    destination: "Chase •••• 6620",
    destinationLong: "Chase Bank **** 6620",
    requested: "24 Nov 2026, 15:06 WAT",
    reviewed: "25 Nov 2026, 10:21 WAT",
    returnedAt: "25 Nov 2026, 10:21 WAT",
    status: "Rejected",
    rejectReason:
      "The name on the Chase account (I. Adeyemi Ventures LLC) doesn't match your verified name, Isaac Adeyemi. Withdrawals can only go to accounts in your own name.",
  },
  {
    reference: "WDR-36Z02M4Q",
    amountUsd: 400,
    destination: "PayPal · i•••••i@gmail.com",
    destinationLong: "PayPal · i•••••i@gmail.com",
    requested: "18 Aug 2026, 16:21 WAT",
    status: "Cancelled",
  },
];

const STATUS_STYLE: Record<WithdrawalStatus, string> = {
  "Under review": "bg-[#FEF4E2] text-[#D97706]",
  Approved: "bg-[#EAF1FB] text-[#23406A]",
  Processing: "bg-[#EAF1FB] text-[#23406A]",
  Paid: "bg-[#E7F6EC] text-[#16A34A]",
  Rejected: "bg-[#FDECEC] text-[#DC2626]",
  Cancelled: "bg-[#F2F4F7] text-[#667085]",
};

function SummaryCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
      <p className="text-[12px] text-[#667085]">{label}</p>
      <p className="mt-3 text-[22px] font-semibold tracking-tight text-[#1B2430]">{value}</p>
      <p className="mt-1.5 text-[12px] text-[#8B93A1]">{note}</p>
    </div>
  );
}

export default function WithdrawalsScreen() {
  const { currency, setCurrency, modal, openWithdraw } = useWallet();
  const money = (usd: number) => formatMoney(convert(usd, "USD", currency), currency);
  const [selected, setSelected] = useState<Withdrawal | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Withdrawal | null>(null);
  const [rows, setRows] = useState(WITHDRAWALS);

  const pending = rows.filter((w) => w.status === "Under review");
  const paid = rows.filter((w) => w.status === "Paid");
  const sum = (list: Withdrawal[]) => list.reduce((total, w) => total + w.amountUsd, 0);

  function confirmCancel() {
    if (!cancelTarget) return;
    setRows((list) =>
      list.map((w) => (w.reference === cancelTarget.reference ? { ...w, status: "Cancelled" as const } : w)),
    );
    setCancelTarget(null);
    setSelected(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-[#8B93A1]">
            <Link href="/wallet" className="hover:text-[#1B2430]">
              Wallet
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-[#1B2430]">Withdrawals</span>
          </nav>
          <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            Withdrawals
          </h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Track every withdrawal request from review to payout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <CurrencyToggle value={currency} onChange={setCurrency} />
          <button
            type="button"
            onClick={openWithdraw}
            className="flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#1B3354]"
          >
            <Icon name="plus" size={15} />
            New withdrawal
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <SummaryCard
          label="Pending"
          value={money(sum(pending))}
          note={`${pending.length} request${pending.length === 1 ? "" : "s"} under review`}
        />
        <SummaryCard label="Paid this year" value={money(sum(paid))} note={`${paid.length} withdrawal${paid.length === 1 ? "" : "s"}`} />
        <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <p className="text-[12px] text-[#667085]">Default payout account</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
              <Icon name="bank" size={16} />
            </span>
            <p className="text-[16px] font-semibold text-[#1B2430]">Chase •••• 6620</p>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#8B93A1]">
            <Icon name="checkCircle" size={13} className="text-[#16A34A]" />
            USD · name matched
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#ECEEF2] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px] text-[#1B2430]">
            <thead className="border-b border-[#ECEEF2] bg-[#FAFBFD] text-[12px] text-[#667085]">
              <tr>
                <th className="px-5 py-3.5 font-medium">Reference</th>
                <th className="px-4 py-3.5 font-medium">Amount</th>
                <th className="px-4 py-3.5 font-medium">Destination</th>
                <th className="px-4 py-3.5 font-medium">Requested</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="w-12 px-4 py-3.5" aria-label="Open" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {rows.map((w) => (
                <tr key={w.reference} className="hover:bg-[#FAFBFD]">
                  <td className="px-5 py-4 font-medium">{w.reference}</td>
                  <td className="whitespace-nowrap px-4 py-4 font-medium">{money(w.amountUsd)}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#475467]">{w.destination}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#475467]">{w.requested}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[w.status]}`}>
                      {w.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(w)}
                      aria-label={`View ${w.reference}`}
                      className="inline-flex rounded-md p-1.5 text-[#8B93A1] hover:bg-[#F2F4F7] hover:text-[#1B2430]"
                    >
                      <Icon name="chevron" size={14} className="-rotate-90" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex gap-3 rounded-xl border border-[#E3EAF5] bg-[#F5F8FC] p-4 text-[12px] leading-relaxed text-[#475467]">
        <Icon name="info" size={16} className="mt-0.5 shrink-0 text-[#23406A]" />
        <p>
          Withdrawals are reviewed within 24 hours. A withdrawal moves through{" "}
          <span className="font-medium text-[#1B2430]">Under review → Approved → Processing → Paid</span>. If
          it&apos;s rejected, the money goes straight back to your available balance. NGN withdrawals use your
          NGN payout account.
        </p>
      </div>

      {selected && (
        <WithdrawalDetailsDrawer
          item={selected}
          currency={currency}
          onClose={() => setSelected(null)}
          onCancel={
            selected.status === "Under review"
              ? () => {
                  setCancelTarget(selected);
                }
              : undefined
          }
        />
      )}

      {cancelTarget && (
        <Modal label="Cancel this withdrawal?" onClose={() => setCancelTarget(null)}>
          <ModalHeader title="Cancel this withdrawal?" onClose={() => setCancelTarget(null)} />
          <p className="text-[13px] text-[#8B93A1]">Your request is still under review, so you can cancel it now.</p>
          <div className="mt-5">
            <DetailsBox>
              <InfoRow label="Amount" value={money(cancelTarget.amountUsd)} />
              <InfoRow label="Reference" value={cancelTarget.reference} />
              <InfoRow label="Returns to" value="Available USD balance, instantly" />
            </DetailsBox>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="button" onClick={() => setCancelTarget(null)} className={btnSecondary}>
              Keep request
            </button>
            <button type="button" onClick={confirmCancel} className={btnPrimary}>
              Cancel withdrawal
            </button>
          </div>
        </Modal>
      )}

      {modal === "withdraw" && <WithdrawModal />}
    </div>
  );
}
