import type { ApiWallet } from "@/src/lib/wallet-api";

export type PayCurrency = "NGN" | "USD";

export const FALLBACK_USD_NGN_RATE = 1452.3;

// Academy checkout uses both wallets: debit the matching currency first,
// then convert the shortfall from the other wallet at the current USD/NGN rate.

export function otherCurrency(currency: PayCurrency): PayCurrency {
  return currency === "NGN" ? "USD" : "NGN";
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

function roundUpMoney(value: number) {
  return Math.ceil((value - 1e-9) * 100) / 100;
}

function roundDownMoney(value: number) {
  return Math.floor((value + 1e-9) * 100) / 100;
}

export function convertPurchaseAmount(
  amount: number,
  from: PayCurrency,
  to: PayCurrency,
  rate: number,
  mode: "up" | "down" = "up"
) {
  if (from === to) return roundMoney(amount);
  const raw = from === "USD" ? amount * rate : amount / rate;
  return mode === "up" ? roundUpMoney(raw) : roundDownMoney(raw);
}

export function walletAvailable(wallets: ApiWallet[], currency: PayCurrency) {
  return wallets.find((wallet) => wallet.currency === currency)?.available ?? 0;
}

export function checkoutCoverage(
  price: number,
  currency: PayCurrency,
  wallets: ApiWallet[],
  rate: number
) {
  const primary = walletAvailable(wallets, currency);
  const other = otherCurrency(currency);
  const otherBalance = walletAvailable(wallets, other);
  const shortfall = Math.max(0, roundMoney(price - primary));
  const convertAmount =
    shortfall > 0 ? convertPurchaseAmount(shortfall, currency, other, rate, "up") : 0;
  const otherSpendable = convertPurchaseAmount(otherBalance, other, currency, rate, "down");
  const available = roundMoney(primary + otherSpendable);
  const canPay = available + 1e-9 >= price;
  const remaining = canPay ? 0 : roundMoney(price - available);
  return {
    primary,
    other,
    otherBalance,
    shortfall,
    convertAmount,
    canConvert: shortfall > 0 && otherBalance + 1e-9 >= convertAmount,
    canPay,
    remaining,
    available,
  };
}
