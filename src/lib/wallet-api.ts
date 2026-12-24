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
  const payload = await apiFetch<{ wallets: ApiWallet[]; usdNgnRate?: number }>("/api/wallets");
  return payload.data?.wallets ?? [];
}

export async function fetchCheckoutWallets() {
  const payload = await apiFetch<{ wallets: ApiWallet[]; usdNgnRate?: number }>("/api/wallets");
  return {
    wallets: payload.data?.wallets ?? [],
    usdNgnRate: payload.data?.usdNgnRate && payload.data.usdNgnRate > 0 ? payload.data.usdNgnRate : 1452.3,
  };
}

export async function fetchWalletLedger(limit = 50) {
  const payload = await apiFetch<{ entries: ApiLedgerEntry[] }>(`/api/wallets/ledger?limit=${limit}`);
  return payload.data?.entries ?? [];
}

export async function initializeFlutterwaveFunding(input: { amount: number; currency?: "NGN" | "USD" }) {
  const payload = await apiFetch<{
    reference: string;
    authorizationUrl: string;
    amount: number;
    currency: "NGN" | "USD";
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
  currency?: "NGN" | "USD";
  channel?: "card" | "bank";
}) {
  const payload = await apiFetch<{
    reference: string;
    authorizationUrl: string;
    accessCode: string;
    amount: number;
    currency: "NGN" | "USD";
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

/** Saves BVN + DOB for identity. Wallets are funded via Paystack/Flutterwave (no per-user VA). */
export async function submitIdentity(input: { country: "NG"; bvn: string; dateOfBirth: string }) {
  const payload = await apiFetch<{ user: CurrentUser }>(
    "/api/users/me/identity",
    { method: "POST", body: input },
  );
  if (!payload.data?.user) {
    throw new Error(payload.message || "Could not save your identity");
  }
  notifyUserUpdated(payload.data.user);
  return payload.data;
}
