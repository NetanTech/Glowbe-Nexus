import WalletOverview from "./components/WalletOverview";
import WalletTransactions from "./components/WalletTransactions";
import { WalletProvider } from "./components/WalletContext";

export default function WalletPage() {
  return (
    <WalletProvider>
      <div className="space-y-8">
        <WalletOverview />
        <WalletTransactions />
      </div>
    </WalletProvider>
  );
}