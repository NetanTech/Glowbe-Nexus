import { Suspense } from "react";
import { WalletProvider } from "../components/WalletContext";
import WithdrawalsScreen from "./components/WithdrawalsScreen";

export default function WalletWithdrawalsPage() {
  return (
    <Suspense fallback={<div className="h-[420px] animate-pulse rounded-xl bg-[#F8F9FB]" />}>
      <WalletProvider>
        <WithdrawalsScreen />
      </WalletProvider>
    </Suspense>
  );
}
