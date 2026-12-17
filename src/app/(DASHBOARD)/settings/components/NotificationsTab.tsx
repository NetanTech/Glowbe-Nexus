"use client";

import { Fragment, useEffect, useState } from "react";
import { fetchNotificationPrefs, saveNotificationPrefs, type NotifPrefs } from "@/src/lib/notifications-api";
import { SetIcon } from "./icons";
import { Toggle, btnPrimary } from "./ui";

const CHANNELS = ["inApp", "email", "sms", "push"] as const;
type Channel = (typeof CHANNELS)[number];
const CHANNEL_LABEL: Record<Channel, string> = { inApp: "In-app", email: "Email", sms: "SMS", push: "Push" };

type Prefs = Record<string, Record<Channel, boolean>>;

type Group = {
  title: string;
  /** In-app and email can't be switched off for these. */
  locked: boolean;
  rows: { id: string; label: string; sub: string }[];
};

const GROUPS: Group[] = [
  {
    title: "Security & account",
    locked: true,
    rows: [
      { id: "signin", label: "Sign-in from a new device", sub: "Includes device, location and time" },
      { id: "sensitive", label: "Password, 2FA or payout account changes", sub: "Sent whenever sensitive details change" },
      { id: "kyc", label: "Identity verification updates", sub: "Submitted, approved or needs another try" },
    ],
  },
  {
    title: "Money movement",
    locked: true,
    rows: [
      { id: "money", label: "Deposits and withdrawals", sub: "Confirmed, approved, paid or rejected" },
      { id: "investment", label: "Investment created, early-exit notice and principal release", sub: "Every change to an investment's status" },
      { id: "maturity", label: "Maturity reminders", sub: "30 days, 7 days and 1 day before maturity" },
    ],
  },
  {
    title: "Updates you can choose",
    locked: false,
    rows: [
      { id: "growth", label: "Daily growth summary", sub: "A short note on how your investments moved today" },
      { id: "courses", label: "Course and mentorship access", sub: "Access links, renewals and payment issues" },
      { id: "support", label: "Support replies", sub: "When our team answers your ticket" },
      { id: "news", label: "News and announcements", sub: "Product updates and market education from Glowbe Nexus" },
    ],
  },
];

const p = (inApp: boolean, email: boolean, sms: boolean, push: boolean) => ({ inApp, email, sms, push });

// Replace with the user's saved preferences from your API.
const SAVED: Prefs = {
  signin: p(true, true, true, true),
  sensitive: p(true, true, true, false),
  kyc: p(true, true, false, true),
  money: p(true, true, true, true),
  investment: p(true, true, false, true),
  maturity: p(true, true, true, true),
  growth: p(true, false, false, true),
  courses: p(true, true, false, false),
  support: p(true, true, false, true),
  news: p(true, false, false, false),
};

export default function NotificationsTab() {
  const [saved, setSaved] = useState<NotifPrefs>(SAVED);
  const [prefs, setPrefs] = useState<NotifPrefs>(SAVED);
  const [status, setStatus] = useState("");
  const dirty = JSON.stringify(prefs) !== JSON.stringify(saved);

  useEffect(() => {
    fetchNotificationPrefs()
      .then((next) => {
        setSaved(next);
        setPrefs(next);
      })
      .catch(() => undefined);
  }, []);

  function toggle(id: string, channel: Channel, value: boolean) {
    setPrefs((all) => ({ ...all, [id]: { ...all[id], [channel]: value } }));
  }

  function save() {
    setStatus("Saving…");
    saveNotificationPrefs(prefs)
      .then((next) => {
        setSaved(next);
        setPrefs(next);
        setStatus("Preferences saved");
        setTimeout(() => setStatus(""), 2000);
      })
      .catch((err) => {
        setStatus(err instanceof Error ? err.message : "Could not save preferences");
      });
  }

  return (
    <div className="space-y-5 pt-6">
      <p className="flex items-start gap-2.5 rounded-xl bg-[#F2F4F7] px-4 py-3 text-[12px] text-[#475467]">
        <SetIcon name="info" size={15} className="mt-px shrink-0" />
        Security and money alerts are always on, so you never miss a sign-in, payment, withdrawal or maturity update. You can
        choose how you hear about everything else.
      </p>

      <div className="overflow-x-auto rounded-xl border border-[#ECEEF2] bg-white">
        <table className="w-full min-w-[640px] text-left">
          <thead className="border-b border-[#ECEEF2] bg-[#FAFBFD] text-[12px] text-[#667085]">
            <tr>
              <th className="px-5 py-3 font-medium">Notification</th>
              {CHANNELS.map((c) => (
                <th key={c} className="w-[88px] px-3 py-3 text-center font-medium">
                  {CHANNEL_LABEL[c]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map((group, gi) => (
              <Fragment key={group.title}>
                <tr className={gi > 0 ? "border-t border-[#ECEEF2]" : ""}>
                  <td colSpan={5} className="px-5 pb-1 pt-4">
                    <span className="flex items-center gap-2 text-[12px] font-semibold text-[#1B2430]">
                      {group.title}
                      {group.locked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-medium text-[#475467]">
                          <SetIcon name="lock" size={11} />
                          Always on
                        </span>
                      )}
                    </span>
                  </td>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3">
                      <p className="text-[13px] font-medium text-[#1B2430]">{row.label}</p>
                      <p className="mt-0.5 text-[11px] text-[#8B93A1]">{row.sub}</p>
                    </td>
                    {CHANNELS.map((c) => {
                      const locked = group.locked && (c === "inApp" || c === "email");
                      return (
                        <td key={c} className="px-3 py-3 text-center">
                          <Toggle
                            label={`${row.label}: ${CHANNEL_LABEL[c]}`}
                            checked={locked || prefs[row.id][c]}
                            locked={locked}
                            onChange={(v) => toggle(row.id, c, v)}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-end gap-3">
        {status && <span className="mr-auto text-[12px] font-medium text-[#16A34A]">{status}</span>}
        {dirty && (
          <button type="button" onClick={() => setPrefs(saved)} className="text-[12px] font-medium text-[#667085] hover:text-[#1B2430]">
            Reset
          </button>
        )}
        <button type="button" onClick={save} disabled={!dirty} className={btnPrimary}>
          Save preferences
        </button>
      </div>
    </div>
  );
}
