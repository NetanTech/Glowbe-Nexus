import Link from "next/link";
import { MyPurchaseEmptyIcon } from "../../../../../public/svgs/svg";
import { PIcon } from "./icons";
import { SUGGESTIONS } from "./purchases-data";

export default function PurchasesEmpty() {
  return (
    <section className="rounded-2xl border border-[#ECEEF2] bg-white px-5 py-12 sm:px-10 sm:py-14">
      <div className="mx-auto flex w-full max-w-[560px] flex-col items-center text-center">
        <div className="flex min-h-[66px] w-full max-w-[170px] items-center justify-center overflow-visible" aria-hidden>
          <MyPurchaseEmptyIcon className="h-[66px] w-[170px] shrink-0" />
        </div>

        <h2 className="mt-7 text-[18px] font-semibold text-[#1B2430] sm:text-[20px]">No purchases yet</h2>
        <p className="mt-2 max-w-[440px] text-[13px] leading-relaxed text-[#667085]">
          When you buy a course or join a mentorship programme, your access link, billing status and receipts will
          appear here.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/academy#mentorship"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            <PIcon name="people" size={16} />
            Explore mentorship
          </Link>
          <Link
            href="/academy"
            className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#1B3354]"
          >
            <PIcon name="book" size={16} />
            Browse courses
          </Link>
        </div>
      </div>

      <div className="mx-auto mt-12 grid w-full max-w-[920px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUGGESTIONS.map((s) => (
          <Link
            key={s.title}
            href={s.href}
            className="flex min-h-[88px] items-center gap-3.5 rounded-xl border border-[#ECEEF2] p-4 transition-colors hover:border-[#D0D5DD]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
              <PIcon name={s.icon} size={18} />
            </span>
            <span className="min-w-0 text-left">
              <span className="block text-[11px] text-[#8B93A1]">{s.eyebrow}</span>
              <span className="mt-0.5 block text-[13px] font-semibold text-[#1B2430]">{s.title}</span>
              <span className="mt-0.5 block text-[11px] text-[#667085]">{s.price}</span>
            </span>
          </Link>
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-[560px] text-center text-[11px] leading-relaxed text-[#8B93A1]">
        All courses and mentorship are for educational purposes only and do not guarantee trading profits or
        investment returns.
      </p>
    </section>
  );
}
