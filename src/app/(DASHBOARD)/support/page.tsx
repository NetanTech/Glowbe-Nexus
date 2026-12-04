"use client";

import { useMemo, useState } from "react";

type TicketStatus = "In progress" | "Awaiting" | "Resolved";
type TicketFilter = "Open" | "Resolved" | "All";

type Ticket = {
  id: string;
  title: string;
  category: string;
  updated: string;
  status: TicketStatus;
  unread?: boolean;
};

const tickets: Ticket[] = [
  {
    id: "#TCK-10482",
    title: "Withdrawal still under review",
    category: "Withdrawals",
    updated: "2h ago",
    status: "In progress",
    unread: true,
  },
  {
    id: "#TCK-10455",
    title: "Can't open Market Mastery folder",
    category: "Courses",
    updated: "Yesterday",
    status: "Awaiting",
    unread: true,
  },
  {
    id: "#TCK-10311",
    title: "Verification asked for a new selfie",
    category: "Verification",
    updated: "12 Nov 2026",
    status: "Resolved",
  },
  {
    id: "#TCK-10207",
    title: "How is daily growth calculated?",
    category: "Investments",
    updated: "03 Nov 2026",
    status: "Resolved",
  },
];

const faqs = [
  {
    q: "When is my investment growth paid?",
    a: "Growth is paid only at maturity, together with your principal. Your dashboard updates every day so you can follow progress, but no interest is paid before the maturity date.",
  },
  {
    q: "How does early exit work?",
    a: "You can submit an early exit notice from your active investment details. Review the applicable notice period and terms before confirming.",
  },
  {
    q: "Why do I need to verify my identity?",
    a: "Identity verification helps protect your account and is required before making your first investment or requesting a withdrawal.",
  },
  {
    q: "How long do withdrawals take?",
    a: "Approved withdrawals are typically processed within 24 to 48 business hours to your verified payout account.",
  },
  {
    q: "I didn't receive my course link",
    a: "Check your My Purchases tab to copy or open your link directly, or click Resend email. If it still does not open, send us a ticket.",
  },
  {
    q: "Can I change my display currency?",
    a: "Yes. Open Settings and switch your display currency between NGN and USD at any time.",
  },
];

const statusClasses: Record<TicketStatus, string> = {
  "In progress": "bg-[#FEF4E2] text-[#D97706]",
  Awaiting: "bg-[#F2F4F7] text-[#475467]",
  Resolved: "bg-[#E7F6EC] text-[#16A34A]",
};

export default function SupportPage() {
  const [filter, setFilter] = useState<TicketFilter>("Open");
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const filtered = useMemo(() => {
    if (filter === "All") return tickets;
    if (filter === "Resolved") return tickets.filter((t) => t.status === "Resolved");
    return tickets.filter((t) => t.status !== "Resolved");
  }, [filter]);

  function copySupportEmail() {
    navigator.clipboard?.writeText("support@glowbenexus.com").catch(() => undefined);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            Help &amp; Support
          </h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Find answers fast, or open a ticket and our team will reply by email and in-app.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
        >
          <span aria-hidden>+</span> New ticket
        </button>
      </div>

      {/* 3 Contact cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F7] text-[#23406A]">
            ?
          </span>
          <h2 className="mt-4 text-[14px] font-semibold text-[#1B2430]">Open a support ticket</h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
            Best for account, wallet or investment questions. Replies within 24 hours.
          </p>
          <button
            type="button"
            className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#23406A] hover:underline"
          >
            New ticket <span aria-hidden>→</span>
          </button>
        </article>

        <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F7] text-[#23406A]">
            ✉
          </span>
          <h2 className="mt-4 text-[14px] font-semibold text-[#1B2430]">Email us</h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
            support@glowbenexus.com · Mon-Sat, 8am-6pm WAT
          </p>
          <button
            type="button"
            onClick={copySupportEmail}
            className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#23406A] hover:underline"
          >
            {copiedEmail ? "Email copied" : "Copy email"} <span aria-hidden>→</span>
          </button>
        </article>

        <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F7] text-[#23406A]">
            ☎
          </span>
          <h2 className="mt-4 text-[14px] font-semibold text-[#1B2430]">Call or WhatsApp</h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
            +234 814 758 3789 · Mon-Fri, 9am-5pm WAT
          </p>
          <a
            href="tel:+2348147583789"
            className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#23406A] hover:underline"
          >
            Call now <span aria-hidden>→</span>
          </a>
        </article>
      </div>

      {/* Tickets + FAQ */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[16px] font-semibold text-[#1B2430]">Your tickets</h2>
            <div className="flex items-center gap-1 rounded-full bg-[#F8F9FB] p-1">
              {(
                [
                  { label: "Open", count: 2 },
                  { label: "Resolved", count: 4 },
                  { label: "All", count: 6 },
                ] as const
              ).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setFilter(item.label)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] transition-colors ${
                    filter === item.label
                      ? "bg-white font-medium text-[#1B2430] shadow-xs"
                      : "text-[#667085] hover:text-[#1B2430]"
                  }`}
                >
                  {item.label}
                  <span className="text-[11px] text-[#8B93A1]">{item.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#ECEEF2] bg-white">
            <table className="w-full min-w-[560px] text-left text-[13px]">
              <thead className="border-b border-[#ECEEF2] bg-[#FAFBFD] text-[12px] font-medium text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Last update</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right" aria-label="View" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F4F7]">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            t.unread ? "bg-[#23406A]" : "bg-transparent"
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#1B2430]">{t.title}</p>
                          <p className="text-[11px] text-[#8B93A1]">{t.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[11px] text-[#475467]">
                        {t.category}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-[#667085]">{t.updated}</td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusClasses[t.status]}`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <button
                        type="button"
                        aria-label={`Open ${t.id}`}
                        className="rounded-md p-1 text-[#8B93A1] hover:bg-[#F2F4F7] hover:text-[#1B2430]"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                          <path d="M1.5 8S4 3.8 8 3.8 14.5 8 14.5 8 12 12.2 8 12.2 1.5 8 1.5 8Z" stroke="currentColor" strokeWidth="1.2" />
                          <circle cx="8" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.2" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <h2 className="text-[16px] font-semibold text-[#1B2430]">Frequently asked</h2>
          <div className="mt-4 divide-y divide-[#F2F4F7]">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3.5 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left text-[13px] font-medium text-[#1B2430]"
                  >
                    <span>{item.q}</span>
                    <span
                      aria-hidden
                      className={`shrink-0 text-[#8B93A1] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    >
                      ▾
                    </span>
                  </button>
                  {isOpen ? (
                    <p className="mt-2 text-[12px] leading-relaxed text-[#667085]">{item.a}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
