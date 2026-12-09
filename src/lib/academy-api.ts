import { apiFetch } from "@/src/lib/auth-api";
import type { ApiWallet } from "@/src/lib/wallet-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";

export type AcademyCourse = {
  id: string;
  title: string;
  level: string;
  description: string;
  badge: string;
  imageUrl: string | null;
  price: number;
  currency: "NGN" | "USD";
  accessType: "lifetime" | "days";
  accessDays: number | null;
  linkLabel: string;
  linkHost: string;
  plan: string;
  href: string;
};

export type AcademyPurchase = {
  id: string;
  purchaseId: string;
  title: string;
  badge: string | null;
  category: "Courses" | "Mentorship";
  productId: string;
  currency: "NGN" | "USD";
  amount: number;
  status: string;
  reference: string;
  accessUrl: string;
  linkLabel: string;
  linkHost: string;
  plan: string | null;
  paidWith: string | null;
  purchasedAt: string;
  accessStartsAt: string;
  accessEndsAt: string | null;
  expiringInDays?: number;
};

export async function fetchAcademyCourses() {
  const response = await fetch(`${API_URL}/api/academy/courses`);
  const payload = (await response.json()) as {
    success: boolean;
    message?: string;
    data?: { courses: AcademyCourse[] };
  };
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || "Could not load courses");
  }
  return payload.data?.courses ?? [];
}

export async function fetchAcademyCourse(courseId: string) {
  const response = await fetch(`${API_URL}/api/academy/courses/${encodeURIComponent(courseId)}`);
  const payload = (await response.json()) as {
    success: boolean;
    message?: string;
    data?: { course: AcademyCourse };
  };
  if (!response.ok || payload.success === false || !payload.data?.course) {
    throw new Error(payload.message || "Course not found");
  }
  return payload.data.course;
}

export async function purchaseAcademyCourse(courseId: string) {
  const payload = await apiFetch<{ purchase: AcademyPurchase; wallets: ApiWallet[] }>(
    `/api/academy/courses/${encodeURIComponent(courseId)}/purchase`,
    { method: "POST", body: {} },
  );
  if (!payload.data?.purchase) {
    throw new Error(payload.message || "Could not complete purchase");
  }
  return payload.data;
}

export async function fetchMyPurchases() {
  const payload = await apiFetch<{ purchases: AcademyPurchase[] }>("/api/academy/purchases");
  return payload.data?.purchases ?? [];
}
