"use client";

import Link from "next/link";
import { SetIcon, type SetIconName } from "./icons";
import { Dialog, Notice, btnPrimary, btnSecondary, btnSmall } from "./ui";

export type Blocker = { icon: SetIconName; title: string; detail: string; action: string; href: string };

// Replace with what your API reports as still held on the account.
export const ACCOUNT_BLOCKERS: Blocker[] = [
  {
    icon: "wallet",
    title: "Withdraw your wallet balances",
    detail: "$36,813.28 and ₦42,000.00 available",
    action: "Withdraw",
    href: "/wallet",
  },
  {
    icon: "layers",
    title: "3 active investments",
    detail: "They must mature or complete a 90-day early-exit notice",
    action: "View",
    href: "/investments",
  },
  {
    icon: "people",
    title: "Group Mentorship subscription",
    detail: "Cancel it so you're not charged again",
    action: "Cancel",
    href: "/purchases",
  },
];

export default function DeleteAccountModal({
  blockers,
  onClose,
  onRequest,
}: {
  blockers: Blocker[];
  onClose: () => void;
  onRequest: () => void;
}) {
  const blocked = blockers.length > 0;

  return (
    <Dialog
      title={blocked ? "Before we can delete your account" : "Delete your account?"}
      subtitle={
        blocked
          ? "We can only close accounts with no money held. Here's what's left to do."
          : "This can't be undone. We'll email you to confirm before anything is deleted."
      }
      icon="trash"
      iconTone="danger"
      onClose={onClose}
    >
      {blocked && (
        <ul className="divide-y divide-[#F2F4F7] rounded-xl border border-[#ECEEF2]">
          {blockers.map((b) => (
            <li key={b.title} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <SetIcon name={b.icon} size={16} className="shrink-0 text-[#475467]" />
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#1B2430]">{b.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#8B93A1]">{b.detail}</p>
                </div>
              </div>
              <Link href={b.href} className={`shrink-0 ${btnSmall}`}>
                {b.action}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className={blocked ? "mt-4" : ""}>
        <Notice>
          When everything is cleared, we&apos;ll delete your data and ask our verification partner, Dojah, to delete your
          identity records too. Transaction records we must keep by law are retained securely.
        </Notice>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Close
        </button>
        <button
          type="button"
          disabled={blocked}
          onClick={onRequest}
          className={`${btnPrimary} ${blocked ? "" : "bg-[#DC2626] hover:bg-[#B91C1C]"}`}
        >
          Request deletion
        </button>
      </div>
    </Dialog>
  );
}
