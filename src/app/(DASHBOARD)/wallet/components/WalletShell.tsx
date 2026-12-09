"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyPaystackFunding } from "@/src/lib/wallet-api";
import { WalletProvider, useWallet } from "./WalletContext";
import WalletOverview from "./WalletOverview";
import WalletTransactions from "./WalletTransactions";
import OfflineBanner from "./OfflineBanner";

function PaystackReturnHandler() {
  const params = useSearchParams();
  const router = useRouter();
  const { applyApiWallets, refreshWallets, openFund } = useWallet();
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const fund = params.get("fund");
    const reference = params.get("reference");
    if (fund !== "paystack" || !reference) return;

    let cancelled = false;
    (async () => {
      try {
        const result = await verifyPaystackFunding(reference);
        if (cancelled) return;
        if (result?.wallets) applyApiWallets(result.wallets);
        await refreshWallets();
        setNotice(`NGN wallet credited · ${reference}`);
      } catch {
        if (!cancelled) setNotice("Payment is still processing. Refresh in a moment if your balance hasn't updated.");
      } finally {
        router.replace("/wallet");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applyApiWallets, openFund, params, refreshWallets, router]);

  if (!notice) return null;
  return (
    <p className="rounded-xl bg-[#E7F6EC] px-4 py-3 text-[13px] font-medium text-[#166534]">{notice}</p>
  );
}

export default function WalletShell() {
  const params = useSearchParams();
  const raw = params.get("edge");
  const edge = raw === "empty" || raw === "error" || raw === "hold" ? raw : null;

  return (
    <WalletProvider edge={edge}>
      <div className="space-y-8 pb-16">
        <PaystackReturnHandler />
        <WalletOverview />
        <WalletTransactions />
      </div>
      <OfflineBanner />
    </WalletProvider>
  );
}
