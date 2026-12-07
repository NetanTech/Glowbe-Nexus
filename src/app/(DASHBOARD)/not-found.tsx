import Link from "next/link";

export default function DashboardNotFound() {
  return (
    <div className="flex min-h-[68vh] flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#F2F4F7] text-[#98A2B3]">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="m16 16 4 4M8.5 11h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </span>
      <p className="mt-8 text-[72px] font-semibold leading-none tracking-tight text-[#D0D5DD]">404</p>
      <h1 className="mt-4 text-[24px] font-semibold tracking-tight text-[#101828]">We can&apos;t find that page</h1>
      <p className="mt-3 max-w-[420px] text-[14px] leading-6 text-[#667085]">
        The link may be old or mistyped. If you followed a link from an email, it may have expired.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/support"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E7EAF0] bg-white px-5 text-[14px] font-semibold text-[#101828] hover:bg-[#F9FAFB]"
        >
          Contact Support
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#23406A] px-5 text-[14px] font-semibold text-white hover:bg-[#1B3354]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path
              d="M2.5 7.5 8 2.5l5.5 5M4 7v5.5A1 1 0 0 0 5 13.5h2.2V10h1.6v3.5H11a1 1 0 0 0 1-1V7"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
