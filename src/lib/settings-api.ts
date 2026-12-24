import { apiFetch } from "@/src/lib/auth-api";

export type SecurityProfile = {
  hasPassword: boolean;
  passwordChangedAt: string | null;
};

export type DeletionBlocker = {
  icon: "wallet" | "layers" | "people";
  title: string;
  detail: string;
  action: string;
  href: string;
};

export type PayoutAccountDto = {
  id: string;
  currency: "NGN" | "USD";
  kind: "bank" | "paypal";
  label: string;
  detail: string;
  accountName: string;
  last4: string;
  bankName: string | null;
  isDefault: boolean;
  createdAt: string;
};

export type NgnBank = { name: string; code: string };

export async function fetchSecurityProfile() {
  const payload = await apiFetch<SecurityProfile>("/api/users/me/security");
  return payload.data ?? { hasPassword: true, passwordChangedAt: null };
}

export async function exportMyData() {
  const payload = await apiFetch<Record<string, unknown>>("/api/users/me/export");
  if (!payload.data) throw new Error(payload.message || "Could not export your data.");
  return payload.data;
}

export async function fetchDeletionCheck() {
  const payload = await apiFetch<{ blockers: DeletionBlocker[]; canDelete: boolean }>("/api/users/me/deletion-check");
  return payload.data ?? { blockers: [], canDelete: false };
}

export async function requestAccountDeletion() {
  return apiFetch("/api/users/me/deletion", { method: "POST", body: {} });
}

export async function fetchPayoutAccounts() {
  const payload = await apiFetch<{ accounts: PayoutAccountDto[]; banks: NgnBank[] }>("/api/payout-accounts");
  return payload.data ?? { accounts: [], banks: [] };
}

export async function resolveNgnAccount(accountNumber: string, bankCode: string) {
  const payload = await apiFetch<{ accountName: string; matched: boolean; verifiedName: string }>(
    "/api/payout-accounts/resolve",
    { method: "POST", body: { accountNumber, bankCode } },
  );
  if (!payload.data) throw new Error(payload.message || "Could not check that account.");
  return payload.data;
}

export async function addPayoutAccount(body: Record<string, unknown>) {
  const payload = await apiFetch<{ account: PayoutAccountDto }>("/api/payout-accounts", { method: "POST", body });
  if (!payload.data?.account) throw new Error(payload.message || "Could not add that payout account.");
  return payload.data.account;
}

export async function setDefaultPayoutAccount(id: string) {
  const payload = await apiFetch<{ account: PayoutAccountDto }>(`/api/payout-accounts/${encodeURIComponent(id)}/default`, {
    method: "POST",
    body: {},
  });
  return payload.data?.account ?? null;
}

export async function removePayoutAccount(id: string, twoFaCode?: string) {
  const payload = await apiFetch<{ accounts: PayoutAccountDto[] }>(
    `/api/payout-accounts/${encodeURIComponent(id)}/remove`,
    { method: "POST", body: { twoFaCode } },
  );
  return payload.data?.accounts ?? [];
}
