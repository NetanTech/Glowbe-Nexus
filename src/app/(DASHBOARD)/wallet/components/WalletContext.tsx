"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { formatDisplayDate, type Currency } from "./wallet-utils";

export type TxStatus = "Success" | "Pending" | "Failed" | "Cancelled";

export type Transaction = {
  id: string;
  description: string;
  type: "topup" | "withdrawal";
  amount: number;
  currency: Currency;
  reference: string;
  date: string;
  status: TxStatus;
};

export type Balances = { available: number; locked: number; pending: number };

type ModalName = "fund" | "withdraw" | null;

type WalletContextValue = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  wallets: Record<Currency, Balances>;
  transactions: Transaction[];
  kycVerified: boolean;
  completeKyc: () => void;
  modal: ModalName;
  openFund: () => void;
  openWithdraw: () => void;
  closeModal: () => void;
  startDeposit: (p: { currency: Currency; amount: number; reference: string }) => void;
  startWithdrawal: (p: { currency: Currency; amount: number; reference: string }) => void;
  cancelWithdrawal: (p: { currency: Currency; amount: number; reference: string }) => void;
};

const initialTransactions: Transaction[] = [
  { id: "1", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55210", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "2", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55211", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "3", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55212", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "4", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55213", date: "May 16, 2026 · 09:41 AM", status: "Success" },
];

const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>("NGN");
  const [modal, setModal] = useState<ModalName>(null);
  // Set to true to skip the identity step. This should come from your API.
  const [kycVerified, setKycVerified] = useState(false);

  // Replace with data from your API.
  const [wallets, setWallets] = useState<Record<Currency, Balances>>({
    NGN: { available: 42000, locked: 42361948.21, pending: 0 },
    USD: { available: 36813.28, locked: 0, pending: 0 },
  });
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  const openFund = useCallback(() => setModal("fund"), []);
  const openWithdraw = useCallback(() => setModal("withdraw"), []);
  const closeModal = useCallback(() => setModal(null), []);
  const completeKyc = useCallback(() => setKycVerified(true), []);

  const startDeposit: WalletContextValue["startDeposit"] = useCallback(({ currency, amount, reference }) => {
    setTransactions((list) => [
      {
        id: reference,
        description: "Wallet topup",
        type: "topup",
        amount,
        currency,
        reference,
        date: formatDisplayDate(new Date()),
        status: "Pending",
      },
      ...list,
    ]);

    // DEMO ONLY: this timer stands in for the payment provider's webhook.
    // In production the wallet is credited by your backend after the webhook is
    // verified, and the UI just refetches the transaction status.
    window.setTimeout(() => {
      setTransactions((list) => list.map((t) => (t.reference === reference ? { ...t, status: "Success" } : t)));
      setWallets((w) => ({ ...w, [currency]: { ...w[currency], available: w[currency].available + amount } }));
    }, 3000);
  }, []);

  const startWithdrawal: WalletContextValue["startWithdrawal"] = useCallback(({ currency, amount, reference }) => {
    setWallets((w) => ({
      ...w,
      [currency]: { ...w[currency], available: w[currency].available - amount, pending: w[currency].pending + amount },
    }));
    setTransactions((list) => [
      {
        id: reference,
        description: "Withdrawal",
        type: "withdrawal",
        amount,
        currency,
        reference,
        date: formatDisplayDate(new Date()),
        status: "Pending",
      },
      ...list,
    ]);
  }, []);

  const cancelWithdrawal: WalletContextValue["cancelWithdrawal"] = useCallback(({ currency, amount, reference }) => {
    setWallets((w) => ({
      ...w,
      [currency]: { ...w[currency], available: w[currency].available + amount, pending: w[currency].pending - amount },
    }));
    setTransactions((list) => list.map((t) => (t.reference === reference ? { ...t, status: "Cancelled" } : t)));
  }, []);

  return (
    <WalletContext.Provider
      value={{
        currency,
        setCurrency,
        wallets,
        transactions,
        kycVerified,
        completeKyc,
        modal,
        openFund,
        openWithdraw,
        closeModal,
        startDeposit,
        startWithdrawal,
        cancelWithdrawal,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}