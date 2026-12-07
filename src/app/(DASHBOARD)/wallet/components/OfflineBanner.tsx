"use client";

import { Icon } from "./icons";
import { useWallet } from "./WalletContext";

export default function OfflineBanner() {
  const { offline, setOffline, retryLoad } = useWallet();
  if (!offline) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#2D323C] bg-[#1B2430] px-4 py-3 text-white shadow-lg sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-[13px]">
          <Icon name="info" size={16} className="shrink-0 text-[#FDB022]" />
          <span>You&apos;re offline. We&apos;ll reconnect automatically and refresh your balances.</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setOffline(false);
            retryLoad();
          }}
          className="text-[13px] font-medium text-white underline-offset-2 hover:underline"
        >
          Retry now
        </button>
      </div>
    </div>
  );
}
