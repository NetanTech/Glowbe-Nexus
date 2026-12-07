"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PIcon } from "./icons";
import PurchaseCard from "./PurchaseCard";
import PurchasesSummary from "./PurchasesSummary";
import PurchasesEmpty from "./PurchasesEmpty";
import PurchaseDetailsDrawer from "./PurchaseDetailsDrawer";
import ManageBillingDrawer from "./ManageBillingDrawer";
import CancelSubscriptionModal from "./CancelSubscriptionModal";
import {
  INITIAL_SUBSCRIPTION,
  OTHER_PURCHASES,
  mentorshipPurchase,
  type Category,
  type CtaAction,
  type Purchase,
  type Subscription,
} from "./purchases-data";

type Filter = "All" | Category;

function useFlash() {
  const [id, setId] = useState<string | null>(null);
  function flash(next: string) {
    setId(next);
    setTimeout(() => setId((cur) => (cur === next ? null : cur)), 1800);
  }
  return [id, flash] as const;
}

export default function PurchasesScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [copiedId, flashCopied] = useFlash();
  const [resentId, flashResent] = useFlash();
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [billingOpen, setBillingOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [sub, setSub] = useState<Subscription>(INITIAL_SUBSCRIPTION);

  // Replace with data from your API. An empty array shows the "No purchases yet" state.
  const purchases: Purchase[] = useMemo(
    () => [OTHER_PURCHASES[0], mentorshipPurchase(sub), ...OTHER_PURCHASES.slice(1)],
    [sub],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return purchases.filter((p) => {
      if (filter !== "All" && p.category !== filter) return false;
      if (!q) return true;
      return [p.title, p.badge, p.meta, p.linkLabel].some((v) => v.toLowerCase().includes(q));
    });
  }, [purchases, filter, query]);

  const details = purchases.find((p) => p.id === detailsId) ?? null;

  function copyLink(p: Purchase) {
    navigator.clipboard?.writeText(p.url).catch(() => undefined);
    flashCopied(p.id);
  }

  function handleCta(action: CtaAction) {
    if (action === "billing") setBillingOpen(true);
    else router.push("/academy");
  }

  function updateCard(card: Subscription["card"]) {
    setSub((s) =>
      s.state === "failed"
        ? {
            ...s,
            card,
            state: "active",
            nextCharge: "01 Jan 2027",
            accessUntil: "31 Dec 2026",
            history: s.history.map((h, i) => (i === 0 ? { ...h, status: "Paid" } : h)),
          }
        : { ...s, card },
    );
  }

  const tabs: { label: Filter; count: number }[] = [
    { label: "All", count: purchases.length },
    { label: "Courses", count: purchases.filter((p) => p.category === "Courses").length },
    { label: "Mentorship", count: purchases.filter((p) => p.category === "Mentorship").length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">My Purchases</h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Courses and mentorship you&apos;ve bought, with your access links in one place.
          </p>
        </div>

        {purchases.length > 0 && (
          <Link
            href="/academy"
            className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
          >
            <PIcon name="book" size={15} />
            Browse Academy
          </Link>
        )}
      </div>

      {purchases.length === 0 ? (
        <PurchasesEmpty />
      ) : (
        <>
          {sub.state === "failed" && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#FCD5D5] bg-[#FEF1F1] p-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#DC2626]">
                  <PIcon name="card" size={16} />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-[#DC2626]">We couldn&apos;t renew your Group Mentorship</p>
                  <p className="mt-0.5 text-[12px] text-[#7A2E2E]">
                    Your card ending {sub.card.last4} was declined on {sub.failedOn}. We&apos;ll try again on{" "}
                    {sub.retryOn.slice(0, 6)}. Update your payment method to keep your community access after{" "}
                    {sub.accessUntil}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBillingOpen(true)}
                className="shrink-0 rounded-lg bg-[#23406A] px-4 py-2.5 text-[12px] font-medium text-white hover:bg-[#1B3354]"
              >
                Update payment method
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F8F9FB] p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setFilter(tab.label)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] transition-colors ${
                    filter === tab.label
                      ? "bg-white font-medium text-[#1B2430] shadow-xs"
                      : "text-[#667085] hover:text-[#1B2430]"
                  }`}
                >
                  {tab.label}
                  <span className="rounded-full bg-[#EEF1F4] px-1.5 py-0.5 text-[10px] text-[#475467]">{tab.count}</span>
                </button>
              ))}
            </div>

            <label className="flex w-full items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 focus-within:border-[#23406A] sm:w-[280px]">
              <PIcon name="search" size={14} className="text-[#8B93A1]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search purchases"
                className="w-full bg-transparent text-[12px] text-[#1B2430] outline-none placeholder:text-[#8B93A1]"
              />
            </label>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-4">
              {filtered.map((p) => (
                <PurchaseCard
                  key={p.id}
                  item={p}
                  copied={copiedId === p.id}
                  resent={resentId === p.id}
                  onCopy={() => copyLink(p)}
                  onResend={() => flashResent(p.id)}
                  onDetails={() => setDetailsId(p.id)}
                  onCta={handleCta}
                />
              ))}

              {filtered.length === 0 && (
                <p className="rounded-xl border border-dashed border-[#E7EAF0] px-5 py-12 text-center text-[13px] text-[#8B93A1]">
                  No purchases match your search.
                </p>
              )}
            </div>

            <PurchasesSummary purchases={purchases} sub={sub} />
          </div>
        </>
      )}

      {details && (
        <PurchaseDetailsDrawer
          item={details}
          onClose={() => setDetailsId(null)}
          onRenew={() => router.push("/academy")}
        />
      )}

      {billingOpen && (
        <ManageBillingDrawer
          sub={sub}
          onClose={() => setBillingOpen(false)}
          onUpdateCard={updateCard}
          onRequestCancel={() => setCancelOpen(true)}
          onResume={() => setSub((s) => ({ ...s, state: "active" }))}
          escapeEnabled={!cancelOpen}
        />
      )}

      {cancelOpen && (
        <CancelSubscriptionModal
          sub={sub}
          onKeep={() => setCancelOpen(false)}
          onConfirm={() => {
            setSub((s) => ({ ...s, state: "cancelled" }));
            setCancelOpen(false);
          }}
        />
      )}
    </div>
  );
}
