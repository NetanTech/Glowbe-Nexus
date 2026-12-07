"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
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

export type LoadState = "ready" | "error";

type ModalName = "fund" | "withdraw" | null;

type WalletContextValue = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  wallets: Record<Currency, Balances>;
  transactions: Transaction[];
  kycVerified: boolean;
  completeKyc: () => void;
  twoFactorEnabled: boolean;
  enableTwoFactor: () => void;
  lastDepositAt: Date | null;
  loadState: LoadState;
  retryLoad: () => void;
  offline: boolean;
  setOffline: (v: boolean) => void;
  isEmpty: boolean;
  modal: ModalName;
  openFund: () => void;
  openWithdraw: () => void;
  closeModal: () => void;
  startDeposit: (p: { currency: Currency; amount: number; reference: string; outcome?: "success" | "failed" | "awaiting" }) => void;
  startWithdrawal: (p: { currency: Currency; amount: number; reference: string }) => void;
  cancelWithdrawal: (p: { currency: Currency; amount: number; reference: string }) => void;
  withdrawHoldRemainingMs: () => number;
};

const FUNDED_WALLETS: Record<Currency, Balances> = {
  NGN: { available: 42000, locked: 42361948.21, pending: 0 },
  USD: { available: 36813.28, locked: 36813.28, pending: 0 },
};

const EMPTY_WALLETS: Record<Currency, Balances> = {
  NGN: { available: 0, locked: 0, pending: 0 },
  USD: { available: 0, locked: 0, pending: 0 },
};

const initialTransactions: Transaction[] = [
  { id: "1", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55210", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "2", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55211", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "3", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55212", date: "May 16, 2026 · 09:41 AM", status: "Success" },
  { id: "4", description: "Wallet topup", type: "topup", amount: 42000, currency: "NGN", reference: "ROI-55213", date: "May 16, 2026 · 09:41 AM", status: "Success" },
];

const HOLD_MS = 24 * 60 * 60 * 1000;

const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}

export function WalletProvider({
  children,
  edge,
}: {
  children: ReactNode;
  /** Demo edges: empty wallet, load failure (WLT-503), or a fresh-deposit withdrawal hold. */
  edge?: "empty" | "error" | "hold" | null;
}) {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [modal, setModal] = useState<ModalName>(null);
  const [kycVerified, setKycVerified] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>(edge === "error" ? "error" : "ready");
  const [offline, setOffline] = useState(edge === "error");
  // Defer Date.now() until after mount. Next.js cacheComponents forbids current time during prerender.
  const [lastDepositAt, setLastDepositAt] = useState<Date | null>(null);

  const [wallets, setWallets] = useState<Record<Currency, Balances>>(
    edge === "empty" ? EMPTY_WALLETS : FUNDED_WALLETS,
  );
  const [transactions, setTransactions] = useState<Transaction[]>(
    edge === "empty" ? [] : initialTransactions,
  );

  useEffect(() => {
    if (edge === "empty") {
      setLastDepositAt(null);
      return;
    }
    if (edge === "hold") {
      // Demo: deposit 2h ago (still inside the 24h window).
      setLastDepositAt(new Date(Date.now() - 2 * 60 * 60 * 1000));
      return;
    }
    // Demo: deposit older than 24h so withdraw is unlocked by default.
    setLastDepositAt(new Date(Date.now() - 48 * 60 * 60 * 1000));
  }, [edge]);

  const isEmpty = useMemo(
    () =>
      transactions.length === 0 &&
      Object.values(wallets).every((w) => w.available === 0 && w.locked === 0 && w.pending === 0),
    [transactions, wallets],
  );

  const openFund = useCallback(() => setModal("fund"), []);
  const openWithdraw = useCallback(() => setModal("withdraw"), []);
  const closeModal = useCallback(() => setModal(null), []);
  const completeKyc = useCallback(() => setKycVerified(true), []);
  const enableTwoFactor = useCallback(() => setTwoFactorEnabled(true), []);

  const retryLoad = useCallback(() => {
    setLoadState("ready");
    setOffline(false);
  }, []);

  const withdrawHoldRemainingMs = useCallback(() => {
    if (!lastDepositAt) return 0;
    return Math.max(0, lastDepositAt.getTime() + HOLD_MS - Date.now());
  }, [lastDepositAt]);

  const startDeposit: WalletContextValue["startDeposit"] = useCallback(
    ({ currency, amount, reference, outcome = "success" }) => {
      setTransactions((list) => [
        {
          id: reference,
          description: "Wallet topup",
          type: "topup",
          amount,
          currency,
          reference,
          date: formatDisplayDate(new Date()),
          status: outcome === "failed" ? "Failed" : "Pending",
        },
        ...list,
      ]);

      if (outcome === "failed") return;

      if (outcome === "awaiting") {
        // Stays pending until the bank confirms (demo: no auto-credit).
        return;
      }

      window.setTimeout(() => {
        setTransactions((list) => list.map((t) => (t.reference === reference ? { ...t, status: "Success" } : t)));
        setWallets((w) => ({
          ...w,
          [currency]: { ...w[currency], available: w[currency].available + amount },
        }));
        setLastDepositAt(new Date());
      }, 2500);
    },
    [],
  );

  const startWithdrawal: WalletContextValue["startWithdrawal"] = useCallback(({ currency, amount, reference }) => {
    setWallets((w) => ({
      ...w,
      [currency]: {
        ...w[currency],
        available: w[currency].available - amount,
        pending: w[currency].pending + amount,
      },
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
      [currency]: {
        ...w[currency],
        available: w[currency].available + amount,
        pending: Math.max(0, w[currency].pending - amount),
      },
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
        twoFactorEnabled,
        enableTwoFactor,
        lastDepositAt,
        loadState,
        retryLoad,
        offline,
        setOffline,
        isEmpty,
        modal,
        openFund,
        openWithdraw,
        closeModal,
        startDeposit,
        startWithdrawal,
        cancelWithdrawal,
        withdrawHoldRemainingMs,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
