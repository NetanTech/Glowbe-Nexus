"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchTwoFaStatus } from "@/src/lib/auth-api";
import {
  DISPLAY_CURRENCY_EVENT,
  getDisplayCurrency,
  setDisplayCurrency,
  type DisplayCurrency,
} from "@/src/lib/display-currency";
import { fetchWalletLedger, fetchWallets, type ApiWallet } from "@/src/lib/wallet-api";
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
  refreshWallets: () => Promise<void>;
  applyApiWallets: (rows: ApiWallet[]) => void;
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
  const [currency, setCurrencyState] = useState<Currency>("NGN");
  const [modal, setModal] = useState<ModalName>(null);
  const [kycVerified, setKycVerified] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>(edge === "error" ? "error" : "ready");
  const [offline, setOffline] = useState(edge === "error");
  // Defer Date.now() until after mount. Next.js cacheComponents forbids current time during prerender.
  const [lastDepositAt, setLastDepositAt] = useState<Date | null>(null);

  // Live mode starts empty; only demo edges use fake funded balances.
  const [wallets, setWallets] = useState<Record<Currency, Balances>>(EMPTY_WALLETS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    setDisplayCurrency(next);
  }, []);

  useEffect(() => {
    setCurrencyState(getDisplayCurrency());
    const onCurrency = (e: Event) => {
      const next = (e as CustomEvent<DisplayCurrency>).detail;
      setCurrencyState(next === "USD" || next === "NGN" ? next : getDisplayCurrency());
    };
    window.addEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
    return () => window.removeEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
  }, []);

  useEffect(() => {
    if (!edge || edge === "empty") {
      setLastDepositAt(null);
      return;
    }
    if (edge === "hold") {
      setWallets(FUNDED_WALLETS);
      setTransactions(initialTransactions);
      // Demo: deposit 2h ago (still inside the 24h window).
      setLastDepositAt(new Date(Date.now() - 2 * 60 * 60 * 1000));
      return;
    }
    if (edge === "error") {
      setLastDepositAt(null);
    }
  }, [edge]);

  const applyApiWallets = useCallback((rows: ApiWallet[]) => {
    setWallets((prev) => {
      const next = { ...prev };
      for (const row of rows) {
        if (row.currency !== "NGN" && row.currency !== "USD") continue;
        next[row.currency] = {
          available: row.available,
          locked: row.locked,
          pending: row.pending,
        };
      }
      return next;
    });
  }, []);

  const refreshWallets = useCallback(async () => {
    if (edge === "empty" || edge === "error" || edge === "hold") return;
    try {
      const [walletRows, ledger] = await Promise.all([fetchWallets(), fetchWalletLedger(40)]);
      applyApiWallets(walletRows);
      setTransactions(
        ledger.map((entry) => ({
          id: entry.id,
          description: entry.description || (entry.type === "credit" ? "Wallet topup" : entry.type),
          type: entry.type === "credit" ? "topup" : "withdrawal",
          amount: entry.amount,
          currency: entry.currency,
          reference: entry.reference,
          date: formatDisplayDate(new Date(entry.createdAt)),
          status: "Success" as TxStatus,
        })),
      );
      setLoadState("ready");
      setOffline(false);
    } catch {
      // Keep local/demo state if the API is offline.
    }
  }, [applyApiWallets, edge]);

  useEffect(() => {
    let cancelled = false;
    fetchTwoFaStatus()
      .then((status) => {
        if (!cancelled) setTwoFactorEnabled(status.enabled);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    void refreshWallets();
  }, [refreshWallets]);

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
    void refreshWallets();
  }, [refreshWallets]);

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
        refreshWallets,
        applyApiWallets,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
