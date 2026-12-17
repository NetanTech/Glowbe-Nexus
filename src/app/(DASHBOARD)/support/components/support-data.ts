export type TicketStatus = "Open" | "In progress" | "Awaiting reply" | "Resolved";
export type TicketFilter = "Open" | "Resolved" | "All";

export type Attachment = { name: string; size: string };

export type TicketMessage = {
  id: string;
  author: "user" | "agent" | "system";
  name?: string;
  time: string;
  body: string;
  attachment?: Attachment;
};

export type RelatedTx = {
  id: string;
  kind: string;
  amount: string;
  status: string;
  href: string;
};

export type Ticket = {
  id: string;
  subject: string;
  category: string;
  status: TicketStatus;
  priority: "Normal" | "High";
  assignee?: string;
  openedAt: string;
  lastReplyAt: string;
  updated: string;
  unread?: boolean;
  relatedTxId?: string;
  messages: TicketMessage[];
};

export const SUPPORT_EMAIL = "support@glowbenexus.com";
export const SUPPORT_PHONE = "+234 814 758 3789";
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_FILES = ["image/png", "image/jpeg", "application/pdf"];

export const CATEGORIES = ["Withdrawals", "Deposits", "Investments", "Courses", "Mentorship", "Verification", "Account"];

export const RELATED_TRANSACTIONS: RelatedTx[] = [
  { id: "WDR-55K90T2A", kind: "Withdrawal", amount: "$1,500.00", status: "Under review", href: "/wallet/withdrawals" },
  { id: "DEP-8F3K21Q7", kind: "Wallet top-up", amount: "$2,500.00", status: "Successful", href: "/wallet/transactions" },
  { id: "ORD-71920", kind: "Market Mastery", amount: "$149.00", status: "Active", href: "/purchases" },
  { id: "INV-26391", kind: "Investment", amount: "$8,000.00", status: "Active", href: "/investments" },
];

export const STATUS_STYLE: Record<TicketStatus, string> = {
  Open: "bg-[#EAF1FB] text-[#23406A]",
  "In progress": "bg-[#FEF4E2] text-[#D97706]",
  "Awaiting reply": "bg-[#F2F4F7] text-[#475467]",
  Resolved: "bg-[#E7F6EC] text-[#16A34A]",
};

export const FAQS = [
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
    a: "Withdrawals are reviewed within 24 hours. Once approved, payouts usually arrive in 1-2 business days to your verified payout account.",
  },
  {
    q: "I didn't receive my course link",
    a: "Open My Purchases to copy or open your link directly, or click Resend email. If it still does not open, send us a ticket.",
  },
  {
    q: "Can I change my display currency?",
    a: "Yes. Open Settings and switch your display currency between NGN and USD at any time.",
  },
];

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: "TCK-10482",
    subject: "Withdrawal still under review",
    category: "Withdrawals",
    status: "In progress",
    priority: "Normal",
    assignee: "Amaka O.",
    openedAt: "24 Nov 2026, 16:10",
    lastReplyAt: "24 Nov 2026, 16:42",
    updated: "2h ago",
    unread: true,
    relatedTxId: "WDR-55K90T2A",
    messages: [
      {
        id: "m1",
        author: "user",
        name: "You",
        time: "24 Nov, 16:10",
        body: "Hi, I requested a withdrawal of $1,500.00 to my Chase account yesterday at 15:06 and it still shows \"Under review\". Could you check the status for me?",
        attachment: { name: "withdrawal-status.png", size: "214 KB" },
      },
      {
        id: "m2",
        author: "agent",
        name: "Amaka O.",
        time: "24 Nov, 16:42",
        body: "Hi John, thanks for reaching out. I can see request WDR-55K90T2A. Because this is your first withdrawal to a new Chase account, our team runs a one-time account check. It's now with our payments team and should be approved today. I'll update you here as soon as it moves to processing.",
      },
      { id: "m3", author: "system", time: "16:43", body: "Status changed to In progress" },
    ],
  },
  {
    id: "TCK-10455",
    subject: "Can't open Market Mastery folder",
    category: "Courses",
    status: "Awaiting reply",
    priority: "Normal",
    assignee: "Tobi A.",
    openedAt: "23 Nov 2026, 09:02",
    lastReplyAt: "23 Nov 2026, 11:30",
    updated: "Yesterday",
    unread: true,
    relatedTxId: "ORD-71920",
    messages: [
      {
        id: "m1",
        author: "user",
        name: "You",
        time: "23 Nov, 09:02",
        body: "The Google Drive link for Market Mastery says I need access. Can you check it?",
      },
      {
        id: "m2",
        author: "agent",
        name: "Tobi A.",
        time: "23 Nov, 11:30",
        body: "Thanks John. Which email address are you signed in to Google Drive with? The folder is shared with j•••••e@gmail.com, so I can add a second address if needed.",
      },
    ],
  },
  {
    id: "TCK-10311",
    subject: "Verification asked for a new selfie",
    category: "Verification",
    status: "Resolved",
    priority: "Normal",
    assignee: "Amaka O.",
    openedAt: "11 Nov 2026, 14:20",
    lastReplyAt: "12 Nov 2026, 10:05",
    updated: "12 Nov 2026",
    messages: [
      {
        id: "m1",
        author: "user",
        name: "You",
        time: "11 Nov, 14:20",
        body: "Verification keeps asking me for a new selfie even after I upload one. Is something wrong?",
      },
      {
        id: "m2",
        author: "agent",
        name: "Amaka O.",
        time: "12 Nov, 10:02",
        body: "The photo was a little dark, so Dojah asked for another one. I've reset the check. Please try again in good light and it should go through.",
      },
      { id: "m3", author: "system", time: "12 Nov, 10:05", body: "Marked as resolved by Amaka O." },
    ],
  },
  {
    id: "TCK-10207",
    subject: "How is daily growth calculated?",
    category: "Investments",
    status: "Resolved",
    priority: "Normal",
    assignee: "Kunle B.",
    openedAt: "02 Nov 2026, 08:45",
    lastReplyAt: "03 Nov 2026, 09:10",
    updated: "03 Nov 2026",
    messages: [
      {
        id: "m1",
        author: "user",
        name: "You",
        time: "02 Nov, 08:45",
        body: "How is the daily growth on my dashboard calculated?",
      },
      {
        id: "m2",
        author: "agent",
        name: "Kunle B.",
        time: "03 Nov, 09:05",
        body: "Your dashboard shows projected growth spread evenly across your plan's term. It's for tracking only. Growth is paid together with your principal at maturity.",
      },
      { id: "m3", author: "system", time: "03 Nov, 09:10", body: "Marked as resolved by Kunle B." },
    ],
  },
];

export function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Validates an upload against the 10 MB / PNG, JPG, PDF rules. Returns an error message or null. */
export function fileError(file: File) {
  if (!ACCEPTED_FILES.includes(file.type)) return "Only PNG, JPG or PDF files are supported.";
  if (file.size > MAX_FILE_BYTES) return "This file is over the 10 MB limit. Try a smaller file or a screenshot.";
  return null;
}

/** Current time in WAT. Only call from event handlers, never during render. */
export function nowWat() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = `${get("day")} ${get("month")}`;
  const time = `${get("hour")}:${get("minute")}`;
  return { short: `${day}, ${time}`, full: `${day} ${get("year")}, ${time}`, time };
}
