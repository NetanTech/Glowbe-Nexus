"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchTwoFaStatus } from "@/src/lib/auth-api";
import type { PayoutAccount } from "./AddPayoutModal";
import { Dialog, TwoFactorStep, btnPrimary, btnSecondary } from "./ui";

export default function RemovePayoutModal({
  account,
  onClose,
  onRemove,
}: {
  account: PayoutAccount;
  onClose: () => void;
  onRemove: (code: string) => void | Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [twoFaRequired, setTwoFaRequired] = useState(false);

  useEffect(() => {
    fetchTwoFaStatus()
      .then((status) => setTwoFaRequired(status.enabled))
      .catch(() => undefined);
  }, []);
  const pending = account.pendingWithdrawal;

  if (pending) {
    return (
      <Dialog title="You can't remove this account yet" subtitle={account.label} icon="bank" iconTone="warn" onClose={onClose}>
        <p className="text-[13px] leading-relaxed text-[#475467]">
          A withdrawal to this account is still being processed. You can remove it once the withdrawal is paid or cancelled.
        </p>
        <dl className="mt-4 space-y-2.5 rounded-xl bg-[#F8F9FB] p-4 text-[12px]">
          <div className="flex justify-between gap-4">
            <dt className="text-[#667085]">Withdrawal</dt>
            <dd className="font-medium text-[#1B2430]">
              {pending.amount} · {pending.reference}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#667085]">Status</dt>
            <dd className="font-medium text-[#D97706]">{pending.status}</dd>
          </div>
        </dl>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Close
          </button>
          <Link href="/wallet/withdrawals" className={`${btnPrimary} text-center`}>
            View withdrawal
          </Link>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      title="Remove this payout account?"
      subtitle={account.label}
      icon="trash"
      iconTone="danger"
      onClose={onClose}
    >
      {confirming ? (
        <TwoFactorStep
          onBack={() => setConfirming(false)}
          onConfirm={onRemove}
          confirmLabel="Remove account"
          required={twoFaRequired}
        />
      ) : (
        <>
          <p className="text-[13px] leading-relaxed text-[#475467]">
            You won&apos;t be able to withdraw to this account any more. You can add it again later.
            {account.isDefault ? " Another account will become your default." : ""}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={onClose} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" onClick={() => setConfirming(true)} className={`${btnPrimary} bg-[#DC2626] hover:bg-[#B91C1C]`}>
              Continue
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}
