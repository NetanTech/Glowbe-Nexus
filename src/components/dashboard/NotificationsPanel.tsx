"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/src/lib/notifications-api";
import { BellsIcon } from "../../../public/svgs/svg";
import { notificationTime, NotifIcon, type AppNotification } from "./notifications-data";
import { panel } from "./ui";

export default function NotificationsPanel() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => n.unread).length;

  const load = useCallback(() => {
    fetchNotifications()
      .then(setItems)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
    const id = window.setInterval(load, 30000);
    return () => window.clearInterval(id);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function markAllRead() {
    setItems((list) => list.map((n) => ({ ...n, unread: false })));
    void markAllNotificationsRead().catch(() => load());
  }

  function openOne(item: AppNotification) {
    setItems((list) => list.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
    void markNotificationRead(item.id).catch(() => load());
    if (item.href) {
      setOpen(false);
      router.push(item.href);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => {
            if (!v) load();
            return !v;
          });
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E7EAF0] bg-white text-[#101828] hover:bg-[#F9FAFB]"
      >
        <BellsIcon size={20} className="text-[#101828]" />
        {unread > 0 ? (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F04438] ring-2 ring-white" />
        ) : null}
      </button>

      {open ? (
        <div className={`absolute right-0 z-50 mt-3 w-[min(100vw-2rem,400px)] ${panel}`}>
          <div className="flex items-center justify-between gap-3 border-b border-[#EAECF0] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[16px] font-semibold text-[#101828]">Notifications</h2>
              {unread > 0 ? (
                <span className="rounded-full bg-[#23406A] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {unread} new
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unread === 0}
              className="shrink-0 text-[13px] font-medium text-[#23406A] hover:underline disabled:text-[#98A2B3] disabled:no-underline"
            >
              Mark all as read
            </button>
          </div>

          <ul className="max-h-[440px] overflow-y-auto">
            {items.length === 0 ? (
              <li className="px-5 py-8 text-center text-[13px] text-[#667085]">No notifications yet.</li>
            ) : null}
            {items.slice(0, 5).map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => openOne(n)}
                  className={`flex w-full gap-3.5 border-b border-[#EAECF0] px-5 py-4 text-left transition-colors last:border-b-0 hover:bg-[#F9FAFB] ${
                    n.unread ? "bg-[#F0F4FA]" : "bg-white"
                  }`}
                >
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#475467]">
                    <NotifIcon name={n.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="text-[14px] font-semibold leading-5 text-[#101828]">{n.title}</span>
                      <span className="shrink-0 pt-0.5 text-[12px] text-[#98A2B3]">{notificationTime(n.createdAt)}</span>
                    </span>
                    <span className="mt-1.5 block text-[13px] leading-5 text-[#667085]">{n.body}</span>
                  </span>
                  {n.unread ? (
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#23406A]" />
                  ) : (
                    <span className="w-2 shrink-0" />
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="border-t border-[#EAECF0] px-5 py-3.5 text-center">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="text-[14px] font-semibold text-[#23406A] hover:underline"
            >
              View all notifications
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
