import { WalletProvider } from "../components/WalletContext";
import WithdrawalsScreen from "./components/WithdrawalsScreen";

export default function WalletWithdrawalsPage() {
  return (
    <WalletProvider>
      <WithdrawalsScreen />
    </WalletProvider>
  );
}
