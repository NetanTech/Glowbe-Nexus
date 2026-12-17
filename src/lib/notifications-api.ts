import { apiFetch } from "@/src/lib/auth-api";
import type { AppNotification } from "@/src/components/dashboard/notifications-data";

export type NotifChannel = "inApp" | "email" | "sms" | "push";
export type NotifPrefs = Record<string, Record<NotifChannel, boolean>>;

export async function fetchNotifications() {
  const payload = await apiFetch<{ notifications: AppNotification[] }>("/api/notifications");
  return payload.data?.notifications ?? [];
}

export async function markNotificationRead(id: string) {
  await apiFetch(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "POST", body: {} });
}

export async function markAllNotificationsRead() {
  await apiFetch("/api/notifications/read-all", { method: "POST", body: {} });
}

export async function fetchNotificationPrefs() {
  const payload = await apiFetch<{ preferences: NotifPrefs }>("/api/notifications/preferences");
  if (!payload.data?.preferences) throw new Error(payload.message || "Could not load preferences");
  return payload.data.preferences;
}

export async function saveNotificationPrefs(preferences: NotifPrefs) {
  const payload = await apiFetch<{ preferences: NotifPrefs }>("/api/notifications/preferences", {
    method: "PUT",
    body: { preferences },
  });
  if (!payload.data?.preferences) throw new Error(payload.message || "Could not save preferences");
  return payload.data.preferences;
}
