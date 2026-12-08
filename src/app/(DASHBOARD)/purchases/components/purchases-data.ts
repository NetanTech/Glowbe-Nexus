import type { PIconName } from "./icons";

export type Category = "Courses" | "Mentorship";

export type PurchaseStatus =
  | "Active"
  | "Payment failed"
  | "Delivering link"
  | "Call booked"
  | "Expired"
  | "Cancelled";

export type CtaAction = "renew" | "billing";

export type Purchase = {
  id: string;
  title: string;
  badge: string;
  category: Category;
  icon: PIconName;
  meta: string;
  price: string;
  currency: "USD" | "NGN";
  amount: number;
  status: PurchaseStatus;
  linkLabel: string;
  linkHost: string;
  url: string;
  note: string;
  noteTone: "warn" | "ok" | "muted";
  cta?: { label: string; action: CtaAction; primary?: boolean };
  plan: string;
  paidWith: string;
  purchasedAt: string;
  accessEnds?: string;
  linkDeliveredAt?: string;
  expiringInDays?: number;
  renewal?: string;
};

export type BillingEntry = { date: string; status: "Paid" | "Failed" };

export type Subscription = {
  id: string;
  state: "active" | "failed" | "cancelled";
  amount: number;
  card: { brand: string; last4: string; exp: string };
  nextCharge: string;
  accessUntil: string;
  retryOn: string;
  failedOn: string;
  memberSince: string;
  history: BillingEntry[];
};

export const MASKED_EMAIL = "j•••••e@gmail.com";

export const STATUS_STYLE: Record<PurchaseStatus, string> = {
  Active: "bg-[#E7F6EC] text-[#16A34A]",
  "Payment failed": "bg-[#FDECEC] text-[#DC2626]",
  "Delivering link": "bg-[#FEF4E2] text-[#D97706]",
  "Call booked": "bg-[#FEF4E2] text-[#D97706]",
  Expired: "bg-[#F2F4F7] text-[#667085]",
  Cancelled: "bg-[#F2F4F7] text-[#667085]",
};

export const INITIAL_SUBSCRIPTION: Subscription = {
  id: "SUB-30418",
  state: "failed",
  amount: 99,
  card: { brand: "Visa", last4: "4821", exp: "08/28" },
  nextCharge: "01 Dec 2026",
  accessUntil: "08 Dec 2026",
  retryOn: "03 Dec 2026",
  failedOn: "01 Dec",
  memberSince: "01 Aug 2026",
  history: [
    { date: "01 Dec 2026", status: "Failed" },
    { date: "01 Nov 2026", status: "Paid" },
    { date: "01 Oct 2026", status: "Paid" },
    { date: "01 Sep 2026", status: "Paid" },
    { date: "01 Aug 2026", status: "Paid" },
  ],
};

const mentorshipBase: Omit<Purchase, "meta" | "status" | "note" | "noteTone" | "cta"> = {
  id: "SUB-30418",
  title: "Group Mentorship",
  badge: "Mentorship",
  category: "Mentorship",
  icon: "people",
  price: "$99.00 / month",
  currency: "USD",
  amount: 99,
  linkLabel: "WhatsApp community",
  linkHost: "WhatsApp",
  url: "https://chat.whatsapp.com/KxP9aL2mQ7vR",
  plan: "Monthly",
  paidWith: "Card · Visa •••• 4821 (Stripe)",
  purchasedAt: "01 Aug 2026, 10:12 WAT",
  linkDeliveredAt: "01 Aug 2026, 10:13 WAT",
};

/** The mentorship card changes with the subscription's billing state. */
export function mentorshipPurchase(sub: Subscription): Purchase {
  const card = `${sub.card.brand} •••• ${sub.card.last4}`;
  const base = { ...mentorshipBase, paidWith: `Card · ${card} (Stripe)` };

  if (sub.state === "failed") {
    return {
      ...base,
      meta: `Monthly · retry ${sub.retryOn} · access until ${sub.accessUntil} · ${sub.id}`,
      status: "Payment failed",
      note: `Renewal failed on ${sub.failedOn}. Your link keeps working during the retry period.`,
      noteTone: "ok",
      cta: { label: "Update card", action: "billing" },
      accessEnds: sub.accessUntil,
    };
  }

  if (sub.state === "cancelled") {
    return {
      ...base,
      meta: `Monthly · cancelled · access until ${sub.accessUntil} · ${sub.id}`,
      status: "Cancelled",
      note: `Subscription cancelled. You keep access until ${sub.accessUntil}.`,
      noteTone: "muted",
      cta: { label: "Manage billing", action: "billing" },
      accessEnds: sub.accessUntil,
    };
  }

  return {
    ...base,
    meta: `Monthly · renews ${sub.nextCharge} · Member since ${sub.memberSince} · ${sub.id}`,
    status: "Active",
    note: `Link delivered to ${MASKED_EMAIL}`,
    noteTone: "ok",
    cta: { label: "Manage billing", action: "billing" },
    accessEnds: sub.accessUntil,
  };
}

export const OTHER_PURCHASES: Purchase[] = [
  {
    id: "ORD-71920",
    title: "Market Mastery",
    badge: "Course 02",
    category: "Courses",
    icon: "book",
    meta: "6-month access · Purchased 28 May 2026 · ORD-71920",
    price: "$149.00",
    currency: "USD",
    amount: 149,
    status: "Active",
    linkLabel: "Google Drive folder",
    linkHost: "Google Drive",
    url: "https://drive.google.com/drive/folders/1Gx7kQm3VtYpR8sLw2",
    note: "Access ends in 4 days (28 Nov 2026). Renew to keep using the materials.",
    noteTone: "warn",
    cta: { label: "Renew access", action: "renew", primary: true },
    plan: "6-month access",
    paidWith: "Card · Visa •••• 4821 (Stripe)",
    purchasedAt: "28 May 2026, 18:40 WAT",
    accessEnds: "28 Nov 2026",
    linkDeliveredAt: "28 May 2026, 18:41 WAT",
    expiringInDays: 4,
    renewal: "Renew for 6 more months at $149.00.",
  },
  {
    id: "ORD-80233",
    title: "Advanced Strategy",
    badge: "Course 03",
    category: "Courses",
    icon: "playlist",
    meta: "One-time · lifetime access · Purchased 14 Sep 2026 · ORD-80233",
    price: "₦300,000.00",
    currency: "NGN",
    amount: 300000,
    status: "Delivering link",
    linkLabel: "YouTube playlist",
    linkHost: "YouTube",
    url: "",
    note: "Taking more than 10 minutes? Contact support and we'll send it manually.",
    noteTone: "ok",
    plan: "Lifetime access",
    paidWith: "Card · Mastercard •••• 1209 (Paystack)",
    purchasedAt: "14 Sep 2026, 12:02 WAT",
  },
  {
    id: "APP-00912",
    title: "Private consultation",
    badge: "Private mentorship",
    category: "Mentorship",
    icon: "chat",
    meta: "$50 consultation fee (non-refundable) · Applied 18 Nov 2026 · APP-00912",
    price: "$50.00",
    currency: "USD",
    amount: 50,
    status: "Call booked",
    linkLabel: "Calendly · 02 Dec 2026, 16:00 WAT",
    linkHost: "Calendly",
    url: "https://calendly.com/glowbe-nexus/private-consultation",
    note: "Booking link sent to your email. Your consultation fee is separate from any mentorship fee.",
    noteTone: "ok",
    plan: "One-off consultation",
    paidWith: "Card · Visa •••• 4821 (Stripe)",
    purchasedAt: "18 Nov 2026, 09:15 WAT",
    linkDeliveredAt: "18 Nov 2026, 09:16 WAT",
  },
  {
    id: "ORD-60117",
    title: "Foundation",
    badge: "Course 01",
    category: "Courses",
    icon: "book",
    meta: "3-month access · Expired 12 Aug 2026 · ORD-60117",
    price: "$59.00",
    currency: "USD",
    amount: 59,
    status: "Expired",
    linkLabel: "Google Drive folder",
    linkHost: "Google Drive",
    url: "https://drive.google.com/drive/folders/08c2Lm9QwErT",
    note: "Your access period ended. The link stays listed here for your records.",
    noteTone: "muted",
    cta: { label: "Renew access", action: "renew", primary: true },
    plan: "3-month access",
    paidWith: "Card · Visa •••• 4821 (Stripe)",
    purchasedAt: "12 May 2026, 11:20 WAT",
    accessEnds: "12 Aug 2026",
    linkDeliveredAt: "12 May 2026, 11:21 WAT",
    renewal: "Renew for 3 more months at $59.00.",
  },
];

export const SUGGESTIONS = [
  { eyebrow: "Course 01", title: "Foundation", price: "From $49 · ₦75,000", icon: "book" as const, href: "/academy" },
  { eyebrow: "Course 02", title: "Market Mastery", price: "From $99 · ₦150,000", icon: "book" as const, href: "/market-mastery" },
  { eyebrow: "Mentorship", title: "Group Mentorship", price: "$99 / month", icon: "people" as const, href: "/academy" },
];

export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "");
}

export function formatAmount(amount: number, currency: "USD" | "NGN") {
  return (
    (currency === "USD" ? "$" : "₦") +
    amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}
