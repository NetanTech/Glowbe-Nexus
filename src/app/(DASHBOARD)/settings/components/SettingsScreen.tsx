"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SetIcon, type SetIconName } from "./icons";
import ProfileTab from "./ProfileTab";
import SecurityTab from "./SecurityTab";
import PayoutTab from "./PayoutTab";
import NotificationsTab from "./NotificationsTab";

const TABS: { id: string; label: string; icon: SetIconName }[] = [
  { id: "profile", label: "Profile", icon: "user" },
  { id: "security", label: "Security", icon: "lock" },
  { id: "payout", label: "Payout accounts", icon: "bank" },
  { id: "notifications", label: "Notifications", icon: "bell" },
];

const TAB_IDS = new Set(TABS.map((t) => t.id));

export default function SettingsScreen({ initialTab }: { initialTab?: string }) {
  const router = useRouter();
  const fromUrl = initialTab && TAB_IDS.has(initialTab) ? initialTab : "profile";
  const [tab, setTab] = useState(fromUrl);

  useEffect(() => {
    setTab(fromUrl);
  }, [fromUrl]);

  function selectTab(next: string) {
    setTab(next);
    router.replace(next === "profile" ? "/settings" : `/settings?tab=${next}`, { scroll: false });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">Settings</h1>
        <p className="mt-1 text-[13px] text-[#8B93A1]">Manage your profile, security, payout accounts and notifications.</p>
      </div>

      <div>
        <div role="tablist" className="flex gap-6 overflow-x-auto border-b border-[#ECEEF2] text-[13px]">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => selectTab(t.id)}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-3 font-medium transition-colors ${
                tab === t.id ? "border-[#23406A] text-[#23406A]" : "border-transparent text-[#667085] hover:text-[#1B2430]"
              }`}
            >
              <SetIcon name={t.icon} size={15} />
              {t.label}
            </button>
          ))}
        </div>

        <div hidden={tab !== "profile"}>
          <ProfileTab />
        </div>
        <div hidden={tab !== "security"}>
          <SecurityTab />
        </div>
        <div hidden={tab !== "payout"}>
          <PayoutTab />
        </div>
        <div hidden={tab !== "notifications"}>
          <NotificationsTab />
        </div>
      </div>
    </div>
  );
}
