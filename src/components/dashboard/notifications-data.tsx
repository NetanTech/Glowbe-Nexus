export type NotifCategory = "Wallet" | "Investments" | "Purchases" | "Security" | "Support";

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  category: NotifCategory;
  unread: boolean;
  icon: "calendar" | "deposit" | "withdraw" | "link" | "monitor" | "chart" | "chat";
  href: string | null;
};

export type NotifGroup = "Today" | "Yesterday" | "Earlier";

export function notificationTime(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

export function notificationGroup(iso: string): NotifGroup {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const day = fmt.format(new Date(iso));
  const today = fmt.format(new Date());
  const yesterday = fmt.format(new Date(Date.now() - 24 * 60 * 60 * 1000));
  if (day === today) return "Today";
  if (day === yesterday) return "Yesterday";
  return "Earlier";
}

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
