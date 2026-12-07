import Link from "next/link";
import { PIcon } from "./icons";
import { SUGGESTIONS } from "./purchases-data";

export default function PurchasesEmpty() {
  return (
    <section className="rounded-2xl border border-[#ECEEF2] bg-white px-5 py-12 sm:px-8">
      <div className="mx-auto flex max-w-[440px] flex-col items-center text-center">
        <div className="flex items-center" aria-hidden>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF1F4] text-[#475467]">
            <PIcon name="book" size={18} />
          </span>
          <span className="relative z-10 -mx-1.5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#23406A] text-white ring-4 ring-white">
            <PIcon name="people" size={20} />
          </span>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF1F4] text-[#475467]">
            <PIcon name="playlist" size={18} />
          </span>
        </div>

        <h2 className="mt-6 text-[18px] font-semibold text-[#1B2430]">No purchases yet</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#667085]">
          When you buy a course or join a mentorship programme, your access link, billing status and receipts will
          appear here.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/academy"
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

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {SUGGESTIONS.map((s) => (
          <Link
            key={s.title}
            href={s.href}
            className="flex items-center gap-3 rounded-xl border border-[#ECEEF2] p-4 transition-colors hover:border-[#D0D5DD]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
              <PIcon name={s.icon} size={18} />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] text-[#8B93A1]">{s.eyebrow}</span>
              <span className="mt-0.5 block text-[13px] font-semibold text-[#1B2430]">{s.title}</span>
              <span className="mt-0.5 block text-[11px] text-[#667085]">{s.price}</span>
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-6 text-center text-[11px] text-[#8B93A1]">
        All courses and mentorship are for educational purposes only and do not guarantee trading profits or
        investment returns.
      </p>
    </section>
  );
}
