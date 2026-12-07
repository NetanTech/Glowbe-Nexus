import { Suspense } from "react";
import WalletShell from "./components/WalletShell";

export default function WalletPage() {
  return (
    <Suspense fallback={<div className="h-[420px] animate-pulse rounded-xl bg-[#F8F9FB]" />}>
      <WalletShell />
    </Suspense>
  );
}
