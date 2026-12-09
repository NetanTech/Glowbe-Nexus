import { apiFetch } from "@/src/lib/auth-api";
import type { ApiWallet } from "@/src/lib/wallet-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";

export type MentorshipTier = {
  id: string;
  name: string;
  billing: "monthly" | "application";
  price: number | null;
  currency: "NGN" | "USD";
  consultationFee: number | null;
  linkLabel: string;
  linkHost: string;
  benefits: string[];
  popular: boolean;
};

export type MentorshipSubscription = {
  id: string;
  subscriptionId: string;
  tierId: string;
  tierName: string;
  status: "active" | "failed" | "cancelled";
  amount: number;
  currency: "NGN" | "USD";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  nextChargeAt: string | null;
  failedAt: string | null;
  memberSince: string;
};

export type PrivateApplyInput = {
  fullName: string;
  email: string;
  phone: string;
  professionalLevel: string;
  experience: string;
  capitalRange: string;
  goals: string;
  availability: string;
};

export async function fetchMentorshipTiers() {
  const response = await fetch(`${API_URL}/api/mentorship/tiers`);
  const payload = (await response.json()) as {
    success: boolean;
    message?: string;
    data?: { tiers: MentorshipTier[] };
  };
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || "Could not load mentorship tiers");
  }
  return payload.data?.tiers ?? [];
}

export async function fetchMySubscriptions() {
  const payload = await apiFetch<{ subscriptions: MentorshipSubscription[] }>(
    "/api/mentorship/subscriptions/me",
  );
  return payload.data?.subscriptions ?? [];
}

export async function subscribeMentorship(tierId: string) {
  const payload = await apiFetch<{
    subscription: MentorshipSubscription;
    purchase: { id: string; accessUrl: string; linkLabel: string; linkHost: string };
    wallets: ApiWallet[];
  }>(`/api/mentorship/tiers/${encodeURIComponent(tierId)}/subscribe`, {
    method: "POST",
    body: {},
  });
  if (!payload.data?.subscription) {
    throw new Error(payload.message || "Could not subscribe");
  }
  return payload.data;
}

export async function renewMentorship(tierId: string) {
  const payload = await apiFetch<{
    subscription: MentorshipSubscription;
    wallets: ApiWallet[];
  }>(`/api/mentorship/subscriptions/${encodeURIComponent(tierId)}/renew`, {
    method: "POST",
    body: {},
  });
  if (!payload.data?.subscription) {
    throw new Error(payload.message || "Could not renew");
  }
  return payload.data;
}

export async function cancelMentorship(tierId: string) {
  const payload = await apiFetch<{ subscription: MentorshipSubscription }>(
    `/api/mentorship/subscriptions/${encodeURIComponent(tierId)}/cancel`,
    { method: "POST", body: {} },
  );
  if (!payload.data?.subscription) {
    throw new Error(payload.message || "Could not cancel");
  }
  return payload.data;
}

export async function applyPrivateMentorship(input: PrivateApplyInput) {
  const payload = await apiFetch<{
    application: {
      id: string;
      status: string;
      reference: string;
      calendlyUrl: string;
      fee: number;
      currency: "NGN" | "USD";
      nonRefundable: boolean;
    };
    purchase: { id: string; accessUrl: string; linkLabel: string; status: string };
    wallets: ApiWallet[];
  }>("/api/mentorship/private/apply", {
    method: "POST",
    body: input,
  });
  if (!payload.data?.application) {
    throw new Error(payload.message || "Could not submit application");
  }
  return payload.data;
}
