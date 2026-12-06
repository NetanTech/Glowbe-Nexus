"use client";

import Link from "next/link";
import { Icon } from "../../components/icons";
import CurrencyToggle from "../../components/CurrencyToggle";
import WithdrawModal from "../../components/WithdrawModal";
import { useWallet } from "../../components/WalletContext";
import { convert, formatMoney } from "../../components/wallet-utils";

type WithdrawalStatus = "Under review" | "Approved" | "Processing" | "Paid" | "Rejected" | "Cancelled";

type Withdrawal = {
  reference: string;
  amountUsd: number;
  destination: string;
  requested: string;
  status: WithdrawalStatus;
};

const WITHDRAWALS: Withdrawal[] = [
  { reference: "WDR-55K90T2A", amountUsd: 1500, destination: "Chase •••• 6620", requested: "24 Nov 2026 · 15:06", status: "Under review" },
  { reference: "WDR-41C77P0B", amountUsd: 3000, destination: "PayPal · i•••••i@gmail.com", requested: "12 Oct 2026 · 10:02", status: "Paid" },
  { reference: "WDR-39A11K8D", amountUsd: 900, destination: "Chase •••• 6620", requested: "02 Sep 2026 · 09:44", status: "Rejected" },
  { reference: "WDR-36Z02M4Q", amountUsd: 400, destination: "PayPal · i•••••i@gmail.com", requested: "18 Aug 2026 · 16:21", status: "Cancelled" },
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

  const pending = WITHDRAWALS.filter((w) => w.status === "Under review");
  const paid = WITHDRAWALS.filter((w) => w.status === "Paid");
  const sum = (list: Withdrawal[]) => list.reduce((total, w) => total + w.amountUsd, 0);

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
              {WITHDRAWALS.map((w) => (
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
                    <Link
                      href="/wallet/transactions"
                      aria-label={`View ${w.reference}`}
                      className="inline-flex rounded-md p-1.5 text-[#8B93A1] hover:bg-[#F2F4F7] hover:text-[#1B2430]"
                    >
                      <Icon name="chevron" size={14} className="-rotate-90" />
                    </Link>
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

      {modal === "withdraw" && <WithdrawModal />}
    </div>
  );
}
