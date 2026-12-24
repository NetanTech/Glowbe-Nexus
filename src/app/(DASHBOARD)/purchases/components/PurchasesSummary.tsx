import Link from "next/link";
import { convertAmount } from "@/src/lib/display-currency";
import { useDisplayCurrency } from "@/src/lib/use-display-currency";
import { PIcon } from "./icons";
import { formatAmount, type Purchase, type Subscription } from "./purchases-data";

const ACTIVE = new Set<Purchase["status"]>(["Active", "Payment failed", "Delivering link"]);

export default function PurchasesSummary({
  purchases,
  sub,
}: {
  purchases: Purchase[];
  sub: Subscription | null;
}) {
  const stats = [
    { label: "Active", value: purchases.filter((p) => ACTIVE.has(p.status)).length },
    { label: "Expiring soon", value: purchases.filter((p) => p.expiringInDays !== undefined).length },
    { label: "Expired", value: purchases.filter((p) => p.status === "Expired").length },
  ];
  const { currency } = useDisplayCurrency();
  const spentTotal = purchases.reduce(
    (total, purchase) => total + convertAmount(purchase.amount, purchase.currency, currency),
    0,
  );
  const nextBilling = !sub
    ? "None"
    : sub.state === "active"
      ? `${formatAmount(convertAmount(sub.amount, sub.currency, currency), currency)} · ${sub.nextCharge}`
      : sub.state === "failed"
        ? `Renew · ${sub.retryOn}`
        : "None";

  return (
    <aside className="space-y-4">
      <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
        <h2 className="text-[14px] font-semibold text-[#1B2430]">Summary</h2>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="min-w-0 rounded-lg bg-[#F8F9FB] p-2.5 sm:p-3">
              <p className="text-[18px] font-semibold text-[#1B2430]">{s.value}</p>
              <p className="mt-0.5 truncate text-[11px] text-[#8B93A1]">{s.label}</p>
            </div>
          ))}
        </div>

        <dl className="mt-4 space-y-2.5 border-t border-[#F2F4F7] pt-4 text-[12px]">
          {[
            ["Spent", formatAmount(spentTotal, currency)],
            ["Next billing", nextBilling],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3">
              <dt className="text-[#8B93A1]">{label}</dt>
              <dd className="font-medium text-[#1B2430]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
          <PIcon name="help" size={16} />
        </span>
        <h3 className="mt-3 text-[14px] font-semibold text-[#1B2430]">Can&apos;t open a link?</h3>
        <p className="mt-2 text-[12px] leading-relaxed text-[#667085]">
          Links are shared by our team through Google Drive, YouTube, WhatsApp or Calendly. Try &quot;Resend
          email&quot;, or contact support and we&apos;ll sort it out.
        </p>
        <Link
          href="/support"
          className="mt-4 flex w-full items-center justify-center rounded-lg border border-[#E7EAF0] bg-white px-4 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
        >
          Contact support
        </Link>
      </div>

      <div className="flex gap-2.5 rounded-xl bg-[#F8F9FB] p-4 text-[11px] leading-relaxed text-[#667085]">
        <PIcon name="info" size={14} className="mt-px shrink-0" />
        <div>
          <p className="font-semibold text-[#1B2430]">Educational disclaimer</p>
          <p className="mt-1">
            All courses and mentorship are for educational purposes only. No course or mentorship guarantees
            trading profits or investment returns.
          </p>
        </div>
      </div>
    </aside>
  );
}
