export type NotifCategory = "Wallet" | "Investments" | "Purchases" | "Security" | "Support";

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  time: string;
  group: "Today" | "Yesterday" | "Earlier";
  category: NotifCategory;
  unread: boolean;
  icon: "calendar" | "deposit" | "withdraw" | "link" | "monitor" | "chart" | "chat";
};

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "1",
    title: "Maturity in 7 days",
    body: "Conservative Growth (INV-26033) matures on 02 Mar 2027. $5,950.00 will be released to your USD wallet.",
    time: "2m ago",
    group: "Today",
    category: "Investments",
    unread: true,
    icon: "calendar",
  },
  {
    id: "2",
    title: "Deposit confirmed",
    body: "$2,500.00 was added to your USD wallet. Ref DEP-8F3K21Q7.",
    time: "1h ago",
    group: "Today",
    category: "Wallet",
    unread: true,
    icon: "deposit",
  },
  {
    id: "3",
    title: "Withdrawal under review",
    body: "We're reviewing your $1,500.00 withdrawal to Chase **** 6620.",
    time: "1h ago",
    group: "Today",
    category: "Wallet",
    unread: true,
    icon: "withdraw",
  },
  {
    id: "4",
    title: "Your course link is ready",
    body: "Market Mastery: open your Google Drive folder from My Purchases.",
    time: "Yesterday",
    group: "Yesterday",
    category: "Purchases",
    unread: false,
    icon: "link",
  },
  {
    id: "5",
    title: "New sign-in to your account",
    body: "Chrome on Windows · Lagos, Nigeria. Not you? Secure your account.",
    time: "Yesterday",
    group: "Yesterday",
    category: "Security",
    unread: false,
    icon: "monitor",
  },
  {
    id: "6",
    title: "Daily growth summary",
    body: "Your investments grew by $15.94 today.",
    time: "Yesterday",
    group: "Yesterday",
    category: "Investments",
    unread: false,
    icon: "chart",
  },
  {
    id: "7",
    title: "Support replied to TCK-10482",
    body: "Amaka O: \"I can see request WDR-55K90T2A...\"",
    time: "2 days ago",
    group: "Earlier",
    category: "Support",
    unread: false,
    icon: "chat",
  },
];

export function NotifIcon({ name }: { name: AppNotification["icon"] }) {
  const common = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true as const };
  switch (name) {
    case "calendar":
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M2.5 6.5h11M5.5 2.5v2M10.5 2.5v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "deposit":
    case "withdraw":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M8 5v6M5.5 8.5 8 11l2.5-2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "link":
      return (
        <svg {...common}>
          <path d="M6.5 9.5 5.2 10.8a2.2 2.2 0 1 1-3.1-3.1L3.4 6.4M9.5 6.5l1.3-1.3a2.2 2.2 0 1 1 3.1 3.1L12.6 9.6M6.2 9.8l3.6-3.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "monitor":
      return (
        <svg {...common}>
          <rect x="2" y="3" width="12" height="8" rx="1.4" stroke="currentColor" strokeWidth="1.2" />
          <path d="M6 13h4M8 11v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M2.5 12.5V3.5M2.5 12.5h11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="m4.5 9 2.5-3 2.5 2 3-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "chat":
      return (
        <svg {...common}>
          <path d="M3 3.5h10a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 13 11.5H7l-3.5 2v-2H3A1.5 1.5 0 0 1 1.5 10V5A1.5 1.5 0 0 1 3 3.5Z" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
  }
}
