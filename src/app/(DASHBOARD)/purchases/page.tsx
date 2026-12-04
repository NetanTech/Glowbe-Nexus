"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Filter = "All" | "Courses" | "Mentorship";

type Purchase = {
  id: string;
  title: string;
  badge: string;
  category: "Courses" | "Mentorship";
  meta: string;
  price: string;
  status: "Active" | "Call booked" | "Expired";
  linkLabel: string;
  url: string;
  note: string;
  noteTone: "warn" | "ok" | "muted";
  cta?: { label: string; primary?: boolean };
};

const purchases: Purchase[] = [
  {
    id: "ORD-17820",
    title: "Market Mastery",
    badge: "Course 02",
    category: "Courses",
    meta: "6-month access · Purchased 28 May 2026 · ORD-17820",
    price: "$149.00",
    status: "Active",
    linkLabel: "Google Drive folder",
    url: "drive.google.com/drive/folders/1Gx7kQ...",
    note: "Access ends in 4 days (28 Nov 2026). Renew to keep using the materials.",
    noteTone: "warn",
    cta: { label: "Renew access", primary: true },
  },
  {
    id: "SUB-30418",
    title: "Group Mentorship",
    badge: "Mentorship",
    category: "Mentorship",
    meta: "Monthly · renews 01 Dec 2026 · Member since 01 Aug 2026 · SUB-30418",
    price: "$99.00 / month",
    status: "Active",
    linkLabel: "WhatsApp community",
    url: "chat.whatsapp.com/KvP9aL2...",
    note: "Link delivered to i****@gmail.com",
    noteTone: "ok",
    cta: { label: "Manage billing" },
  },
  {
    id: "ORD-80233",
    title: "Advanced Strategy",
    badge: "Course 03",
    category: "Courses",
    meta: "One-time · lifetime access · Purchased 14 Sep 2026 · ORD-80233",
    price: "₦300,000.00",
    status: "Active",
    linkLabel: "YouTube playlist",
    url: "youtube.com/playlist?list=PLgS3...",
    note: "Link delivered to i****@gmail.com",
    noteTone: "ok",
  },
  {
    id: "APP-00912",
    title: "Private consultation",
    badge: "Private mentorship",
    category: "Mentorship",
    meta: "$50 consultation fee (non-refundable) · Applied 18 Nov 2026 · APP-00912",
    price: "$50.00",
    status: "Call booked",
    linkLabel: "Calendly · 02 Dec 2026, 16:00 WAT",
    url: "calendly.com/glowbe-nexus/private...",
    note: "Booking link sent to your email. Your consultation fee is separate from any mentorship fee.",
    noteTone: "ok",
  },
  {
    id: "ORD-60117",
    title: "Foundation",
    badge: "Course 01",
    category: "Courses",
    meta: "3-month access · Expired 12 Aug 2026 · ORD-60117",
    price: "$59.00",
    status: "Expired",
    linkLabel: "Google Drive folder",
    url: "drive.google.com/drive/folders/08c2...",
    note: "Your access period ended. The link stays listed here for your records.",
    noteTone: "muted",
    cta: { label: "Renew access", primary: true },
  },
];

const statusBadge: Record<Purchase["status"], string> = {
  Active: "bg-[#E7F6EC] text-[#16A34A]",
  "Call booked": "bg-[#FEF4E2] text-[#D97706]",
  Expired: "bg-[#F2F4F7] text-[#667085]",
};

export default function PurchasesPage() {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return purchases.filter((item) => {
      if (filter !== "All" && item.category !== filter) return false;
      if (!q) return true;
      return [item.title, item.badge, item.meta, item.linkLabel].some((v) =>
        v.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  function copyLink(id: string, url: string) {
    navigator.clipboard?.writeText(`https://${url}`).catch(() => undefined);
    setCopiedId(id);
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            My Purchases
          </h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Courses and mentorship you&apos;ve bought, with your access links in one place.
          </p>
        </div>

        <Link
          href="/academy"
          className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
        >
          Browse Academy
        </Link>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F8F9FB] p-1">
          {(
            [
              { label: "All", count: purchases.length },
              { label: "Courses", count: purchases.filter((p) => p.category === "Courses").length },
              {
                label: "Mentorship",
                count: purchases.filter((p) => p.category === "Mentorship").length,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setFilter(item.label)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] transition-colors ${
                filter === item.label
                  ? "bg-white font-medium text-[#1B2430] shadow-xs"
                  : "text-[#667085] hover:text-[#1B2430]"
              }`}
            >
              {item.label}
              <span className="rounded-full bg-[#EEF1F4] px-1.5 py-0.5 text-[10px] text-[#475467]">
                {item.count}
              </span>
            </button>
          ))}
        </div>

        <label className="flex w-full items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 sm:w-[280px]">
          <span className="text-[#8B93A1]" aria-hidden>
            ⌕
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search purchases"
            className="w-full bg-transparent text-[12px] text-[#1B2430] outline-none placeholder:text-[#8B93A1]"
          />
        </label>
      </div>

      {/* Main grid */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          {filtered.map((item) => {
            const expired = item.status === "Expired";
            return (
              <article
                key={item.id}
                className="rounded-xl border border-[#ECEEF2] bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F7] text-[14px] text-[#475467]">
                      ▤
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[14px] font-semibold text-[#1B2430]">{item.title}</h2>
                        <span className="rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-medium text-[#667085]">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#8B93A1]">{item.meta}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[14px] font-semibold text-[#1B2430]">{item.price}</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium ${statusBadge[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* Access link box */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8F9FB] px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-[#1B2430]">{item.linkLabel}</p>
                    <p className="truncate text-[11px] text-[#8B93A1]">{item.url}</p>
                  </div>

                  {expired ? (
                    <span className="rounded-md bg-[#EEF1F4] px-3 py-1.5 text-[11px] font-medium text-[#8B93A1]">
                      Link expired
                    </span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyLink(item.id, item.url)}
                        className="rounded-md border border-[#E7EAF0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1B2430] hover:bg-[#F2F4F7]"
                      >
                        {copiedId === item.id ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        className="rounded-md border border-[#E7EAF0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1B2430] hover:bg-[#F2F4F7]"
                      >
                        Open
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer row */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F2F4F7] pt-3.5 text-[11px]">
                  <p
                    className={
                      item.noteTone === "warn"
                        ? "text-[#D97706]"
                        : item.noteTone === "ok"
                          ? "text-[#16A34A]"
                          : "text-[#8B93A1]"
                    }
                  >
                    {item.note}
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className="text-[#667085] hover:text-[#1B2430]">
                      Resend email
                    </button>
                    <button type="button" className="text-[#667085] hover:text-[#1B2430]">
                      Receipt
                    </button>
                    {item.cta ? (
                      <button
                        type="button"
                        className={
                          item.cta.primary
                            ? "rounded-lg bg-[#23406A] px-3.5 py-1.5 font-medium text-white hover:bg-[#1B3354]"
                            : "rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-1.5 font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
                        }
                      >
                        {item.cta.label}
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right sidebar */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
            <h2 className="text-[14px] font-semibold text-[#1B2430]">Summary</h2>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-[#F8F9FB] p-3">
                <p className="text-[18px] font-semibold text-[#1B2430]">3</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">Active</p>
              </div>
              <div className="rounded-lg bg-[#F8F9FB] p-3">
                <p className="text-[18px] font-semibold text-[#1B2430]">1</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">Expiring soon</p>
              </div>
              <div className="rounded-lg bg-[#F8F9FB] p-3">
                <p className="text-[18px] font-semibold text-[#1B2430]">1</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">Expired</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 border-t border-[#F2F4F7] pt-4 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[#8B93A1]">Spent (USD)</span>
                <span className="font-medium text-[#1B2430]">$357.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B93A1]">Spent (NGN)</span>
                <span className="font-medium text-[#1B2430]">₦300,000.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B93A1]">Next billing</span>
                <span className="font-medium text-[#1B2430]">$99.00 · 01 Dec 2026</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
            <h3 className="text-[14px] font-semibold text-[#1B2430]">Can&apos;t open a link?</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-[#667085]">
              Links are shared by our team through Google Drive, YouTube, WhatsApp or Calendly. Try
              &quot;Resend email&quot;, or contact support and we&apos;ll sort it out.
            </p>
            <Link
              href="/support"
              className="mt-4 flex w-full items-center justify-center rounded-lg border border-[#E7EAF0] bg-white px-4 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
            >
              Contact support
            </Link>
          </div>

          <div className="rounded-xl border border-[#ECEEF2] bg-[#FAFBFD] p-4 text-[11px] leading-relaxed text-[#667085]">
            <p className="font-semibold text-[#1B2430]">Educational disclaimer</p>
            <p className="mt-1">
              All courses and mentorship are for educational purposes only. No course or mentorship
              guarantees trading profits or investment returns.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
