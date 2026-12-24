import { apiFetch } from "@/src/lib/auth-api";
import type { ApiWallet } from "@/src/lib/wallet-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";

export type AcademyCourse = {
  id: string;
  title: string;
  level: string;
  levelRank?: number | null;
  description: string;
  badge: string;
  imageUrl: string | null;
  price: number;
  priceUsd?: number;
  priceNgn?: number;
  renewalPrice?: number | null;
  currency: "NGN" | "USD";
  accessType: "lifetime" | "days";
  accessDays: number | null;
  youtubePlaylistUrl?: string;
  videoIds?: string[];
  linkLabel: string;
  linkHost: string;
  plan: string;
  href: string;
};

export type UnlockedCourse = {
  id: string;
  title: string;
  playlistUrl: string | null;
  status: "waiting_for_access" | "ready" | "expired" | string;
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
  accessStatus?: string | null;
  googleEmail?: string | null;
  isRenewal?: boolean;
  reference: string;
  accessUrl: string;
  linkLabel: string;
  linkHost: string;
  plan: string | null;
  paidWith: string | null;
  purchasedAt: string;
  accessStartsAt: string;
  accessEndsAt: string | null;
  grantedAt?: string | null;
  removedAt?: string | null;
  expiringInDays?: number;
  buyerStatus?: string;
  unlockedCourses?: UnlockedCourse[];
};

export type AcademyPreview = {
  id: string;
  title: string;
  youtubeVideoId: string;
  embedUrl: string;
};

export async function fetchAcademyCourses() {
  const response = await fetch(`${API_URL}/api/academy/courses`);
  const payload = (await response.json()) as {
    success: boolean;
    message?: string;
    data?: { courses: AcademyCourse[]; usdNgnRate?: number };
  };
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || "Could not load courses");
  }
  return {
    courses: payload.data?.courses ?? [],
    usdNgnRate: payload.data?.usdNgnRate ?? 1452.3,
  };
}

export async function fetchAcademyCourse(courseId: string) {
  const response = await fetch(`${API_URL}/api/academy/courses/${encodeURIComponent(courseId)}`);
  const payload = (await response.json()) as {
    success: boolean;
    message?: string;
    data?: {
      course: AcademyCourse;
      unlocks?: { id: string; title: string }[];
      usdNgnRate?: number;
    };
  };
  if (!response.ok || payload.success === false || !payload.data?.course) {
    throw new Error(payload.message || "Course not found");
  }
  return payload.data;
}

export async function fetchAcademyPreviews() {
  const response = await fetch(`${API_URL}/api/academy/previews`);
  const payload = (await response.json()) as {
    success: boolean;
    message?: string;
    data?: { previews: AcademyPreview[] };
  };
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || "Could not load previews");
  }
  return payload.data?.previews ?? [];
}

export async function purchaseAcademyCourse(
  courseId: string,
  opts: { googleEmail: string; isRenewal?: boolean }
) {
  const payload = await apiFetch<{ purchase: AcademyPurchase; wallets: ApiWallet[] }>(
    `/api/academy/courses/${encodeURIComponent(courseId)}/purchase`,
    {
      method: "POST",
      body: {
        googleEmail: opts.googleEmail,
        isRenewal: Boolean(opts.isRenewal),
      },
    }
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

export async function createTestPurchase(opts: { courseId?: string; grant?: boolean }) {
  const payload = await apiFetch<{ purchase: AcademyPurchase }>("/api/academy/test-purchase", {
    method: "POST",
    body: { courseId: opts.courseId, grant: Boolean(opts.grant) },
  });
  if (!payload.data?.purchase) throw new Error(payload.message || "Could not create the test purchase");
  return payload.data.purchase;
}

export async function grantTestPurchase(purchaseId?: string) {
  const payload = await apiFetch<{ purchase: AcademyPurchase }>("/api/academy/test-grant", {
    method: "POST",
    body: { purchaseId },
  });
  if (!payload.data?.purchase) throw new Error(payload.message || "Could not grant the test purchase");
  return payload.data.purchase;
}

