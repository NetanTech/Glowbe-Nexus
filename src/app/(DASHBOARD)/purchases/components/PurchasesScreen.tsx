"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchMyPurchases, type AcademyPurchase } from "@/src/lib/academy-api";
import { useDisplayCurrency } from "@/src/lib/use-display-currency";
import { convertAmount } from "@/src/lib/display-currency";
import TestAcademyTools from "@/src/components/TestAcademyTools";
import {
  cancelMentorship,
  fetchMySubscriptions,
  renewMentorship,
  type MentorshipSubscription,
} from "@/src/lib/mentorship-api";
import { PIcon, type PIconName } from "./icons";
import PurchaseCard from "./PurchaseCard";
import PurchasesSummary from "./PurchasesSummary";
import PurchasesEmpty from "./PurchasesEmpty";
import PurchaseDetailsDrawer from "./PurchaseDetailsDrawer";
import ManageBillingDrawer from "./ManageBillingDrawer";
import CancelSubscriptionModal from "./CancelSubscriptionModal";
import {
  mentorshipPurchaseFromSub,
  type Category,
  type CtaAction,
  type Purchase,
  type PurchaseStatus,
  type Subscription,
} from "./purchases-data";

function formatMoney(amount: number, currency: "NGN" | "USD") {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Africa/Lagos",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatDay(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function courseIcon(productId: string): PIconName {
  if (productId === "advanced-strategy") return "playlist";
  if (productId === "private") return "chat";
  if (productId === "group" || productId === "premium") return "people";
  return "book";
}

function mapApiPurchase(row: AcademyPurchase): Purchase {
  const status = (row.status as PurchaseStatus) || "Active";
  const isMentorship = row.category === "Mentorship";
  const isCourse = row.category === "Courses";
  const waiting = isCourse && (row.buyerStatus === "waiting_for_access" || status === "Delivering link");
  const expired = isCourse && (row.buyerStatus === "expired" || status === "Expired" || status === "Cancelled");
  const playlists = (row.unlockedCourses || [])
    .filter((course) => course.status === "ready" && course.playlistUrl)
    .map((course) => ({ title: course.title, url: course.playlistUrl as string }));
  const accessLabel = row.accessEndsAt
    ? `Access ends ${formatWhen(row.accessEndsAt)}`
    : isMentorship
      ? row.plan || "Mentorship"
      : "Lifetime access";
  return {
    id: row.reference,
    title: row.title,
    badge: row.badge || (isMentorship ? "Mentorship" : "Course"),
    category: isMentorship ? "Mentorship" : "Courses",
    icon: courseIcon(row.productId),
    meta: `${row.plan || (isMentorship ? "Mentorship" : "Course")} · Purchased ${formatWhen(row.purchasedAt)} · ${row.reference}`,
    price: formatMoney(row.amount, row.currency),
    currency: row.currency,
    amount: row.amount,
    status,
    linkLabel: row.linkLabel,
    linkHost: row.linkHost,
    url: playlists[0]?.url || row.accessUrl,
    playlists,
    productId: isCourse ? row.productId : undefined,
    note: waiting
      ? "Payment is confirmed. Playlist links show here after access is granted."
      : expired
        ? "Access ended. Renew to start the YouTube invite again."
        : row.expiringInDays != null && row.expiringInDays <= 7
          ? `Access ends in ${row.expiringInDays} day${row.expiringInDays === 1 ? "" : "s"}. Renew to keep using the materials.`
          : isMentorship && status === "Call booked"
            ? "Booking link is ready. Consultation fee is non-refundable and separate from any mentorship fee."
            : isCourse
              ? "Open the playlist on YouTube while signed in with the Google account from checkout."
              : "Link ready for this purchase.",
    noteTone:
      waiting || expired || (row.expiringInDays != null && row.expiringInDays <= 7) ? "warn" : "ok",
    cta:
      isCourse && (expired || (row.expiringInDays != null && row.expiringInDays <= 7))
        ? { label: "Renew access", action: "renew", primary: true }
        : row.expiringInDays != null && row.expiringInDays <= 7
          ? { label: "Renew access", action: "renew", primary: true }
          : undefined,
    plan: row.plan || accessLabel,
    paidWith: row.paidWith || `${row.currency} wallet`,
    purchasedAt: `${formatWhen(row.purchasedAt)} WAT`,
    accessEnds: row.accessEndsAt ? formatWhen(row.accessEndsAt) : undefined,
    linkDeliveredAt: `${formatWhen(row.purchasedAt)} WAT`,
    expiringInDays: row.expiringInDays,
    renewal:
      row.expiringInDays != null
        ? `Renew for another term at ${formatMoney(row.amount, row.currency)}.`
        : undefined,
  };
}

function mapSubscription(
  row: MentorshipSubscription,
  history: Subscription["history"] = [],
): Subscription {
  return {
    id: row.id,
    tierId: row.tierId,
    tierName: row.tierName,
    state: row.status,
    amount: row.amount,
    currency: row.currency,
    paymentMethod: `${row.currency} wallet`,
    nextCharge: row.nextChargeAt ? formatDay(row.nextChargeAt) : formatDay(row.currentPeriodEnd),
    accessUntil: formatDay(row.currentPeriodEnd),
    retryOn: row.nextChargeAt ? formatDay(row.nextChargeAt) : formatDay(row.currentPeriodEnd),
    failedOn: row.failedAt ? formatDay(row.failedAt) : formatDay(row.currentPeriodEnd),
    memberSince: formatDay(row.memberSince),
    history,
  };
}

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
  const { currency: displayCurrency } = useDisplayCurrency();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [copiedId, flashCopied] = useFlash();
  const [resentId, flashResent] = useFlash();
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [billingOpen, setBillingOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [listPurchases, setListPurchases] = useState<Purchase[]>([]);
  const [rawPurchases, setRawPurchases] = useState<AcademyPurchase[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [activeSubId, setActiveSubId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [renewing, setRenewing] = useState(false);
  const [renewError, setRenewError] = useState("");
  const [cancelPending, setCancelPending] = useState(false);

  const reload = useCallback(async () => {
    const [purchaseRows, subRows] = await Promise.all([
      fetchMyPurchases().catch(() => [] as AcademyPurchase[]),
      fetchMySubscriptions().catch(() => [] as MentorshipSubscription[]),
    ]);

    const liveTierIds = new Set(subRows.map((s) => s.tierId));

    // Courses + private consult + historical mentorship renewals.
    // Live monthly mentorship is rendered from subscription state.
    const visible = purchaseRows
      .filter((row) => {
        if (row.category !== "Mentorship") return true;
        if (row.productId === "private") return true;
        if (!liveTierIds.has(row.productId)) return true;
        return row.status !== "Active" && row.status !== "Payment failed";
      })
      .map(mapApiPurchase);

    const mappedSubs = subRows.map((s) => {
      const related = purchaseRows.filter(
        (r) => r.category === "Mentorship" && r.productId === s.tierId,
      );
      const history = related.slice(0, 6).map((r) => ({
        date: formatDay(r.purchasedAt),
        status: (r.status === "Payment failed" ? "Failed" : "Paid") as "Paid" | "Failed",
      }));
      return mapSubscription(s, history);
    });

    setRawPurchases(purchaseRows);
    setListPurchases(visible);
    setSubs(mappedSubs);
    setActiveSubId((cur) => {
      if (cur && mappedSubs.some((s) => s.id === cur)) return cur;
      return mappedSubs[0]?.id ?? null;
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    reload()
      .catch(() => {
        if (!cancelled) {
          setListPurchases([]);
          setSubs([]);
          setRawPurchases([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const purchases: Purchase[] = useMemo(() => {
    const cards = subs.map((sub) => {
      const latest = rawPurchases.find(
        (r) =>
          r.category === "Mentorship" &&
          r.productId === sub.tierId &&
          (r.status === "Active" || r.status === "Payment failed" || r.status === "Cancelled"),
      );
      return mentorshipPurchaseFromSub(
        sub,
        latest
          ? {
              url: latest.accessUrl,
              linkLabel: latest.linkLabel,
              linkHost: latest.linkHost,
              paidWith: latest.paidWith || undefined,
              purchasedAt: `${formatWhen(latest.purchasedAt)} WAT`,
            }
          : undefined,
      );
    });
    return [...listPurchases, ...cards].map((item) => ({
      ...item,
      price:
        item.currency === displayCurrency
          ? item.price
          : `${formatMoney(convertAmount(item.amount, item.currency, displayCurrency), displayCurrency)}${item.price.includes("/ month") ? " / month" : ""}`,
    }));
  }, [listPurchases, subs, rawPurchases, displayCurrency]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return purchases.filter((p) => {
      if (filter !== "All" && p.category !== filter) return false;
      if (!q) return true;
      return [p.title, p.badge, p.meta, p.linkLabel].some((v) => v.toLowerCase().includes(q));
    });
  }, [purchases, filter, query]);

  const details = purchases.find((p) => p.id === detailsId) ?? null;
  const billingSub =
    subs.find((s) => s.id === activeSubId) ||
    subs.find((s) => s.state === "failed") ||
    subs[0] ||
    null;
  const failedSub = subs.find((s) => s.state === "failed");

  function copyLink(p: Purchase) {
    navigator.clipboard?.writeText(p.url).catch(() => undefined);
    flashCopied(p.id);
  }

  function handleCta(action: CtaAction, purchaseId: string) {
    if (action === "billing") {
      const match =
        subs.find((s) => s.id === purchaseId) ||
        subs.find((s) => purchases.find((p) => p.id === purchaseId)?.title === s.tierName);
      if (match) setActiveSubId(match.id);
      setBillingOpen(true);
    } else {
      const item = purchases.find((p) => p.id === purchaseId);
      router.push(
        item?.productId ? `/academy?renew=${encodeURIComponent(item.productId)}` : "/academy"
      );
    }
  }

  async function handleRenew() {
    if (!billingSub) return;
    setRenewing(true);
    setRenewError("");
    try {
      await renewMentorship(billingSub.tierId);
      await reload();
      setBillingOpen(false);
    } catch (err) {
      setRenewError(err instanceof Error ? err.message : "Could not renew");
    } finally {
      setRenewing(false);
    }
  }

  async function handleCancel() {
    if (!billingSub) return;
    setCancelPending(true);
    try {
      await cancelMentorship(billingSub.tierId);
      await reload();
      setCancelOpen(false);
    } catch {
      // keep modal open
    } finally {
      setCancelPending(false);
    }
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

      <TestAcademyTools onDone={() => void reload()} />

      {!loaded ? (
        <div className="h-40 animate-pulse rounded-xl bg-[#F8F9FB]" />
      ) : purchases.length === 0 ? (
        <PurchasesEmpty />
      ) : (
        <>
          {failedSub && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#FCD5D5] bg-[#FEF1F1] p-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#DC2626]">
                  <PIcon name="card" size={16} />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-[#DC2626]">
                    We couldn&apos;t renew your {failedSub.tierName}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#7A2E2E]">
                    Your period ended on {failedSub.failedOn}. Fund your {failedSub.currency} wallet and renew
                    to keep community access after {failedSub.accessUntil}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveSubId(failedSub.id);
                  setBillingOpen(true);
                }}
                className="shrink-0 rounded-lg bg-[#23406A] px-4 py-2.5 text-[12px] font-medium text-white hover:bg-[#1B3354]"
              >
                Renew from wallet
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

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,320px)]">
            <div className="min-w-0 space-y-4">
              {filtered.map((p) => (
                <PurchaseCard
                  key={p.id}
                  item={p}
                  copied={copiedId === p.id}
                  resent={resentId === p.id}
                  onCopy={() => copyLink(p)}
                  onResend={() => flashResent(p.id)}
                  onDetails={() => setDetailsId(p.id)}
                  onCta={(action) => handleCta(action, p.id)}
                />
              ))}

              {filtered.length === 0 && (
                <p className="rounded-xl border border-dashed border-[#E7EAF0] px-5 py-12 text-center text-[13px] text-[#8B93A1]">
                  No purchases match your search.
                </p>
              )}
            </div>

            <PurchasesSummary purchases={purchases} sub={billingSub} />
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

      {billingOpen && billingSub && (
        <ManageBillingDrawer
          sub={billingSub}
          renewing={renewing}
          renewError={renewError}
          onClose={() => setBillingOpen(false)}
          onRenew={handleRenew}
          onRequestCancel={() => setCancelOpen(true)}
          escapeEnabled={!cancelOpen}
        />
      )}

      {cancelOpen && billingSub && (
        <CancelSubscriptionModal
          sub={billingSub}
          onKeep={() => setCancelOpen(false)}
          onConfirm={() => {
            if (!cancelPending) void handleCancel();
          }}
        />
      )}
    </div>
  );
}
