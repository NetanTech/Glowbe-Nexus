"use client";

import { useSearchParams } from "next/navigation";
import { WalletProvider } from "./WalletContext";
import WalletOverview from "./WalletOverview";
import WalletTransactions from "./WalletTransactions";
import OfflineBanner from "./OfflineBanner";

export default function WalletShell() {
  const params = useSearchParams();
  const raw = params.get("edge");
  const edge = raw === "empty" || raw === "error" || raw === "hold" ? raw : null;

  return (
    <WalletProvider edge={edge}>
      <div className="space-y-8 pb-16">
        <WalletOverview />
        <WalletTransactions />
      </div>
      <OfflineBanner />
    </WalletProvider>
  );
}
