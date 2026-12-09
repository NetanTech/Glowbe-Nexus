"use client";

import Link from "next/link";
import { InvestmentEmptyIcon } from "../../../../../public/svgs/svg";

const noteClass =
  "font-dm text-[12px] font-normal leading-[20px] tracking-[-0.02em] text-[#505050]";

function WalletIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 19h8c2 0 3-1 3-3V8c0-2-1-3-3-3H8C6 5 5 6 5 8v8c0 2 1 3 3 3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 9.5h2.48a2.5 2.5 0 0 1 0 5H5M19 9.99h-3M19 14h-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const STEPS = [
  {
    n: "1",
    title: "Fund your wallet",
    body: "Add NGN or USD from your bank or card.",
  },
  {
    n: "2",
    title: "Verify your identity",
    body: "One-click check with Uzaba takes about 2 mins.",
  },
  {
    n: "3",
    title: "Choose a portfolio",
    body: "Conservative, Balanced or Aggressive.",
  },
  {
    n: "4",
    title: "Track your growth",
    body: "Daily updates, reminders before maturity.",
  },
] as const;

export default function InvestmentsEmpty() {
  return (
    <div className="flex flex-col gap-8 pb-2">
      <section className="rounded-[12px] border border-[#E7E7E7] bg-white px-5 py-10 text-center sm:px-10 sm:py-12">
        <div className="mx-auto flex max-w-[560px] flex-col items-center">
          <div className="flex min-h-[66px] w-full max-w-[174px] items-center justify-center" aria-hidden>
            <InvestmentEmptyIcon className="h-[66px] w-[174px] shrink-0" />
          </div>

          <h2 className="mt-7 text-[18px] font-semibold tracking-tight text-[#1B2430] sm:text-[20px]">
            You haven&apos;t made an investment yet
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#667085]">
            Pick a growth portfolio and a 1-5 year tenure. Your growth updates every day and is paid
            at maturity. Minimum $500 or ₦750,000.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/wallet"
              className="inline-flex items-center gap-2 rounded-lg border border-[#1B2838] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2838] transition-colors hover:bg-[#F8F9FB]"
            >
              <WalletIcon />
              Fund wallet
            </Link>
            <Link
              href="/investments/new"
              className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path
                  d="M7 2.5v9M2.5 7h9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              Start investing
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((step) => (
          <article
            key={step.n}
            className="rounded-[12px] border border-[#E7E7E7] bg-white p-4 text-left"
          >
            <p className="text-[12px] font-medium text-[#8B93A1]">{step.n}</p>
            <h3 className="mt-2 text-[14px] font-semibold text-[#1B2430]">{step.title}</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-[#667085]">{step.body}</p>
          </article>
        ))}
      </div>

      <div className="flex items-start gap-2.5 rounded-[10px] bg-[#F2F4F7] p-4">
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          className="mt-0.5 shrink-0 text-[#505050]"
          aria-hidden
        >
          <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M7 6.2V9.5M7 4.5v.2"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
        <div>
          <p className="font-dm text-[12px] font-semibold leading-[20px] tracking-[-0.02em] text-[#1B2430]">
            Risk disclosure
          </p>
          <p className={`mt-1 ${noteClass}`}>
            Trading forex involves significant risk. Past performance is not a guarantee of future
            results. Projected returns are illustrative and never guaranteed.
          </p>
        </div>
      </div>
    </div>
  );
}
