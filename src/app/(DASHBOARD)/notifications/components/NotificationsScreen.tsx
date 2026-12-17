"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  notificationGroup,
  notificationTime,
  NotifIcon,
  type AppNotification,
  type NotifCategory,
} from "@/src/components/dashboard/notifications-data";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/src/lib/notifications-api";

const TABS = ["All", "Unread", "Wallet", "Investments", "Purchases", "Security", "Support"] as const;
type Tab = (typeof TABS)[number];

export default function NotificationsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [tab, setTab] = useState<Tab>("All");
  const unreadCount = items.filter((n) => n.unread).length;

  useEffect(() => {
    fetchNotifications()
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  const filtered = useMemo(() => {
    if (tab === "All") return items;
    if (tab === "Unread") return items.filter((n) => n.unread);
    return items.filter((n) => n.category === (tab as NotifCategory));
  }, [items, tab]);

  const groups = useMemo(() => {
    const order = ["Today", "Yesterday", "Earlier"] as const;
    return order
      .map((g) => ({ group: g, rows: filtered.filter((n) => notificationGroup(n.createdAt) === g) }))
      .filter((g) => g.rows.length > 0);
  }, [filtered]);

  function markAllRead() {
    setItems((list) => list.map((n) => ({ ...n, unread: false })));
    void markAllNotificationsRead().catch(() => undefined);
  }

  function openOne(item: AppNotification) {
    setItems((list) => list.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
    void markNotificationRead(item.id).catch(() => undefined);
    if (item.href) router.push(item.href);
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#101828]">Notifications</h1>
          <p className="mt-1.5 text-[14px] text-[#667085]">
            Updates about your money, investments, purchases and account.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="inline-flex h-10 items-center rounded-xl border border-[#E7EAF0] bg-white px-4 text-[13px] font-semibold text-[#101828] hover:bg-[#F9FAFB] disabled:opacity-50"
          >
            Mark all as read
          </button>
          <Link
            href="/settings?tab=notifications"
            className="inline-flex h-10 items-center rounded-xl border border-[#E7EAF0] bg-white px-4 text-[13px] font-semibold text-[#101828] hover:bg-[#F9FAFB]"
          >
            Preferences
          </Link>
        </div>
      </div>

      <div role="tablist" className="flex gap-6 overflow-x-auto border-b border-[#EAECF0] text-[14px]">
        {TABS.map((t) => {
          const label = t === "Unread" ? `Unread (${unreadCount})` : t;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`-mb-px shrink-0 border-b-2 pb-3.5 font-medium transition-colors ${
                tab === t
                  ? "border-[#23406A] text-[#23406A]"
                  : "border-transparent text-[#667085] hover:text-[#101828]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="space-y-8">
        {groups.length === 0 ? (
          <div className="rounded-2xl border border-[#E7EAF0] bg-white px-6 py-16 text-center text-[14px] text-[#667085]">
            No notifications in this filter.
          </div>
        ) : (
          groups.map(({ group, rows }) => (
            <section key={group}>
              <h2 className="mb-3 text-[13px] font-semibold text-[#667085]">{group}</h2>
              <ul className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white">
                {rows.map((n) => (
                  <li key={n.id} className="border-b border-[#EAECF0] last:border-b-0">
                    <button
                      type="button"
                      onClick={() => openOne(n)}
                      className={`flex w-full gap-4 px-5 py-5 text-left transition-colors hover:bg-[#F9FAFB] ${
                        n.unread ? "bg-[#F0F4FA]" : "bg-white"
                      }`}
                    >
                      <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#475467]">
                        <NotifIcon name={n.icon} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="text-[15px] font-semibold text-[#101828]">{n.title}</span>
                          <span className="text-[12px] text-[#98A2B3]">{notificationTime(n.createdAt)}</span>
                          <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[11px] font-medium text-[#475467]">
                            {n.category}
                          </span>
                        </span>
                        <span className="mt-2 block text-[14px] leading-6 text-[#667085]">{n.body}</span>
                      </span>
                      {n.unread ? <span className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#23406A]" /> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      <p className="pt-1 text-[13px] leading-5 text-[#98A2B3]">
        Security and money notifications can&apos;t be turned off. Manage everything else in Settings &gt; Notifications.
      </p>
    </div>
  );
}
