"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyFlutterwaveFunding, verifyPaystackFunding } from "@/src/lib/wallet-api";
import { WalletProvider, useWallet } from "./WalletContext";
import WalletOverview from "./WalletOverview";
import WalletTransactions from "./WalletTransactions";
import OfflineBanner from "./OfflineBanner";

function PaymentReturnHandler() {
  const params = useSearchParams();
  const router = useRouter();
  const { applyApiWallets, refreshWallets } = useWallet();
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const fund = params.get("fund");
    // Our redirect uses reference=; Flutterwave may also append tx_ref / status.
    const reference = params.get("reference") || params.get("tx_ref") || "";
    const flwStatus = (params.get("status") || "").toLowerCase();
    const looksFlutterwave =
      fund === "flutterwave" || Boolean(params.get("tx_ref")) || flwStatus === "successful";
    const looksPaystack = fund === "paystack";

    if (!reference || (!looksFlutterwave && !looksPaystack)) return;

    let cancelled = false;
    (async () => {
      try {
        const result = looksFlutterwave
          ? await verifyFlutterwaveFunding(reference)
          : await verifyPaystackFunding(reference);
        if (cancelled) return;
        if (result?.wallets) applyApiWallets(result.wallets);
        await refreshWallets();
        setNotice(`NGN wallet credited · ${reference}`);
      } catch {
        if (!cancelled) {
          setNotice("Payment is still processing. Refresh in a moment if your balance hasn't updated.");
        }
      } finally {
        router.replace("/wallet");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applyApiWallets, params, refreshWallets, router]);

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
        <PaymentReturnHandler />
        <WalletOverview />
        <WalletTransactions />
      </div>
      <OfflineBanner />
    </WalletProvider>
  );
}
