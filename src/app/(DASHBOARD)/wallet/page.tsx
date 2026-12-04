import WalletOverview from "./components/WalletOverview";
import WalletTransactions from "./components/WalletTransactions";
import { WalletProvider } from "./components/WalletContext";

export default function WalletPage() {
  return (
    <WalletProvider>
      <div className="space-y-9 pb-6">
        <WalletOverview />
        <WalletTransactions />
      </div>
    </WalletProvider>
  );
}