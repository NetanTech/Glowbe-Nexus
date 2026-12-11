import { apiFetch } from "@/src/lib/auth-api";
import type { ApiWallet } from "@/src/lib/wallet-api";

export type ApiInvestment = {
  id: string;
  investmentId: string;
  reference: string;
  portfolioId: string;
  name: string;
  currency: "NGN" | "USD";
  principal: number;
  current: number;
  growth: number;
  rate: number;
  tenureYears: number;
  term: string;
  projectedMaturity: number;
  status: "Active" | "Notice given" | "Matured" | "Cancelled" | string;
  startsAt: string;
  maturesAt: string;
  progress: number;
  daysLeft: number;
  createdAt: string;
};

export async function fetchInvestments() {
  const payload = await apiFetch<{ investments: ApiInvestment[] }>("/api/investments");
  return payload.data?.investments ?? [];
}

export async function fetchInvestment(reference: string) {
  const payload = await apiFetch<{ investment: ApiInvestment }>(
    `/api/investments/${encodeURIComponent(reference)}`
  );
  return payload.data?.investment ?? null;
}

export async function createInvestment(input: {
  portfolioId: "conservative" | "balanced" | "aggressive" | string;
  currency: "NGN" | "USD";
  principal: number;
  tenureYears: number;
  reference?: string;
}) {
  const payload = await apiFetch<{ investment: ApiInvestment; wallets: ApiWallet[] }>("/api/investments", {
    method: "POST",
    body: input,
  });
  if (!payload.data?.investment) {
    throw new Error(payload.message || "Could not create investment");
  }
  return payload.data;
}
