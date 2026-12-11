import { apiFetch, notifyUserUpdated, type CurrentUser } from "@/src/lib/auth-api";

export type ApiWallet = {
  walletId?: string;
  currency: "NGN" | "USD";
  available: number;
  locked: number;
  pending: number;
  updatedAt?: string;
};

export type ApiLedgerEntry = {
  id: string;
  currency: "NGN" | "USD";
  type: string;
  amount: number;
  availableAfter: number;
  lockedAfter: number;
  pendingAfter: number;
  reference: string;
  provider: string | null;
  description: string | null;
  createdAt: string;
};

export async function fetchWallets() {
  const payload = await apiFetch<{ wallets: ApiWallet[] }>("/api/wallets");
  return payload.data?.wallets ?? [];
}

export async function fetchWalletLedger(limit = 50) {
  const payload = await apiFetch<{ entries: ApiLedgerEntry[] }>(`/api/wallets/ledger?limit=${limit}`);
  return payload.data?.entries ?? [];
}

export async function initializeFlutterwaveFunding(input: { amount: number; currency?: "NGN" }) {
  const payload = await apiFetch<{
    reference: string;
    authorizationUrl: string;
    amount: number;
    currency: "NGN";
    publicKey: string | null;
  }>("/api/payments/flutterwave/initialize", {
    method: "POST",
    body: {
      amount: input.amount,
      currency: input.currency || "NGN",
      returnOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
    },
  });
  if (!payload.data?.authorizationUrl) {
    throw new Error(payload.message || "Could not start Flutterwave payment");
  }
  return payload.data;
}

export async function verifyFlutterwaveFunding(reference: string) {
  const payload = await apiFetch<{
    reference: string;
    status: string;
    amount: number;
    currency: "NGN" | "USD";
    wallets: ApiWallet[];
  }>(`/api/payments/flutterwave/verify/${encodeURIComponent(reference)}`);
  return payload.data;
}

export async function initializePaystackFunding(input: {
  amount: number;
  currency?: "NGN";
  channel?: "card" | "bank";
}) {
  const payload = await apiFetch<{
    reference: string;
    authorizationUrl: string;
    accessCode: string;
    amount: number;
    currency: "NGN";
    publicKey: string | null;
  }>("/api/payments/paystack/initialize", {
    method: "POST",
    body: {
      amount: input.amount,
      currency: input.currency || "NGN",
      channel: input.channel || "card",
      returnOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
    },
  });
  if (!payload.data?.authorizationUrl) {
    throw new Error(payload.message || "Could not start Paystack payment");
  }
  return payload.data;
}

export async function verifyPaystackFunding(reference: string) {
  const payload = await apiFetch<{
    reference: string;
    status: string;
    amount: number;
    currency: "NGN" | "USD";
    wallets: ApiWallet[];
  }>(`/api/payments/paystack/verify/${encodeURIComponent(reference)}`);
  return payload.data;
}

export type MoniepointAccount = {
  provider: "moniepoint";
  currency: "NGN";
  bankName: string;
  bankCode: string | null;
  accountNumber: string;
  accountName: string;
  accountReference: string;
  displayNumber: string;
  status: string;
  sandbox?: boolean;
};

/** Saves BVN + DOB and issues the user's dedicated Moniepoint NGN account. */
export async function submitIdentity(input: { country: "NG"; bvn: string; dateOfBirth: string }) {
  const payload = await apiFetch<{ user: CurrentUser; account: MoniepointAccount; created: boolean }>(
    "/api/users/me/identity",
    { method: "POST", body: input },
  );
  if (!payload.data?.account) {
    throw new Error(payload.message || "Could not set up your wallet");
  }
  if (payload.data.user) notifyUserUpdated(payload.data.user);
  return payload.data;
}

export async function fetchMoniepointAccount() {
  const payload = await apiFetch<{ account: MoniepointAccount }>("/api/payments/moniepoint/account");
  return payload.data?.account ?? null;
}

export async function createMoniepointAccount(input: { bvn?: string; nin?: string }) {
  const payload = await apiFetch<{ account: MoniepointAccount; created: boolean }>(
    "/api/payments/moniepoint/account",
    { method: "POST", body: input },
  );
  if (!payload.data?.account) {
    throw new Error(payload.message || "Could not create Moniepoint account");
  }
  return payload.data;
}
