export type PlacementStatus = "Active" | "Notice given" | "Matured";

export type Placement = {
  id: string;
  name: string;
  term: string;
  principalUsd: number;
  currentUsd: number;
  growthUsd: number;
  maturity: string;
  progress: number;
  status: PlacementStatus;
  currency: "USD" | "NGN";
  startDate: string;
  contractRate: number;
  targetRange: string;
  compounding: string;
  noticePeriod: string;
  earnedTodayUsd: number;
  projectedMaturityUsd: number;
  daysLeft: number;
  startIso: string;
  maturityIso: string;
  noticeDate?: string;
  releaseDate?: string;
  noticeDaysLeft?: number;
  noticeProgress?: number;
  historyDays?: number;
};

export type DailyGrowthRow = {
  date: string;
  rate: string;
  earnedUsd: number | null;
  totalGrowthUsd: number;
  valueUsd: number;
  noticeGiven?: boolean;
};

export type Reminder = {
  date: string;
  label: string;
};

export const placements: Placement[] = [
  {
    id: "INV-24817",
    name: "Balanced Growth",
    term: "3 yrs",
    principalUsd: 10000,
    currentUsd: 13545.26,
    growthUsd: 3545.26,
    maturity: "15 May 2028",
    progress: 51,
    status: "Active",
    currency: "USD",
    startDate: "16 May 2025",
    contractRate: 22,
    targetRange: "20–24% p.a.",
    compounding: "Annual",
    noticePeriod: "90 days · principal only",
    earnedTodayUsd: 7.38,
    projectedMaturityUsd: 18158.48,
    daysLeft: 539,
    startIso: "2025-05-16",
    maturityIso: "2028-05-15",
    noticeDate: "24 Nov 2026",
    releaseDate: "22 Feb 2027",
    noticeDaysLeft: 90,
    noticeProgress: 8,
    historyDays: 557,
  },
  {
    id: "INV-26033",
    name: "Conservative Growth",
    term: "1 yr",
    principalUsd: 5000,
    currentUsd: 5678.49,
    growthUsd: 678.49,
    maturity: "02 Mar 2027",
    progress: 73,
    status: "Active",
    currency: "USD",
    startDate: "02 Mar 2026",
    contractRate: 19,
    targetRange: "18–20% p.a.",
    compounding: "Annual",
    noticePeriod: "90 days · principal only",
    earnedTodayUsd: 0.82,
    projectedMaturityUsd: 5950,
    daysLeft: 98,
    startIso: "2026-03-02",
    maturityIso: "2027-03-02",
    historyDays: 267,
  },
  {
    id: "INV-26391",
    name: "Aggressive Growth",
    term: "5 yrs",
    principalUsd: 8000,
    currentUsd: 8924.5,
    growthUsd: 924.5,
    maturity: "10 Jun 2031",
    progress: 9,
    status: "Active",
    currency: "USD",
    startDate: "10 Jun 2026",
    contractRate: 36,
    targetRange: "34–39% p.a.",
    compounding: "Annual",
    noticePeriod: "90 days · principal only",
    earnedTodayUsd: 2.14,
    projectedMaturityUsd: 36200,
    daysLeft: 1646,
    startIso: "2026-06-10",
    maturityIso: "2031-06-10",
    historyDays: 180,
  },
  {
    id: "INV-21904",
    name: "Conservative Growth",
    term: "1 yr",
    principalUsd: 4000,
    currentUsd: 4760,
    growthUsd: 760,
    maturity: "12 Jan 2026",
    progress: 100,
    status: "Matured",
    currency: "USD",
    startDate: "12 Jan 2025",
    contractRate: 19,
    targetRange: "18–20% p.a.",
    compounding: "Annual",
    noticePeriod: "90 days · principal only",
    earnedTodayUsd: 0,
    projectedMaturityUsd: 4760,
    daysLeft: 0,
    startIso: "2025-01-12",
    maturityIso: "2026-01-12",
    historyDays: 365,
  },
];

export const dailyGrowthById: Record<string, DailyGrowthRow[]> = {
  "INV-24817": [
    { date: "24 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.38, totalGrowthUsd: 3545.26, valueUsd: 13545.26 },
    { date: "23 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.37, totalGrowthUsd: 3537.88, valueUsd: 13537.88 },
    { date: "22 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.36, totalGrowthUsd: 3530.51, valueUsd: 13530.51 },
    { date: "21 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.35, totalGrowthUsd: 3523.15, valueUsd: 13523.15 },
    { date: "20 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.34, totalGrowthUsd: 3515.8, valueUsd: 13515.8 },
  ],
};

export const noticeDailyGrowthById: Record<string, DailyGrowthRow[]> = {
  "INV-24817": [
    {
      date: "24 Nov 2026",
      rate: "Notice given",
      earnedUsd: null,
      totalGrowthUsd: 3545.26,
      valueUsd: 13545.26,
      noticeGiven: true,
    },
    { date: "23 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.37, totalGrowthUsd: 3537.88, valueUsd: 13537.88 },
    { date: "22 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.36, totalGrowthUsd: 3530.51, valueUsd: 13530.51 },
    { date: "21 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.35, totalGrowthUsd: 3523.15, valueUsd: 13523.15 },
    { date: "20 Nov 2026", rate: "0.0545% / day", earnedUsd: 7.34, totalGrowthUsd: 3515.8, valueUsd: 13515.8 },
  ],
};

export const remindersById: Record<string, Reminder[]> = {
  "INV-24817": [
    { date: "16 Apr 2028", label: "30 days before maturity" },
    { date: "09 May 2028", label: "7 days before maturity" },
    { date: "15 May 2028", label: "1 day before maturity" },
    { date: "16 May 2028", label: "$13,551.48 released to available balance" },
  ],
};

export function getPlacement(id: string) {
  return placements.find((p) => p.id === id) ?? null;
}

export function getDailyGrowth(id: string, noticeGiven = false): DailyGrowthRow[] {
  if (noticeGiven) {
    return (
      noticeDailyGrowthById[id] ??
      noticeDailyGrowthById["INV-24817"] ??
      dailyGrowthById[id] ??
      dailyGrowthById["INV-24817"] ??
      []
    );
  }
  return dailyGrowthById[id] ?? dailyGrowthById["INV-24817"] ?? [];
}

export function getReminders(id: string) {
  return remindersById[id] ?? remindersById["INV-24817"];
}

export type PendingInvestment = {
  id: string;
  name: string;
  principal: number;
  currency: "USD" | "NGN";
  tenure: number;
  rate: number;
  projected: number;
  startLabel: string;
  maturityLabel: string;
};

const PENDING_KEY = "glowbe:pending-investment";

export function savePendingInvestment(data: PendingInvestment) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(data));
}

export function readPendingInvestment(id: string): PendingInvestment | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingInvestment;
    return parsed.id === id ? parsed : null;
  } catch {
    return null;
  }
}

export function apiInvestmentToPlacement(row: {
  id: string;
  reference?: string;
  name: string;
  currency: "USD" | "NGN";
  principal: number;
  current?: number;
  growth?: number;
  rate: number;
  tenureYears: number;
  term?: string;
  projectedMaturity: number;
  status: string;
  startsAt: string;
  maturesAt: string;
  progress: number;
  daysLeft: number;
}): Placement {
  const start = new Date(row.startsAt);
  const maturity = new Date(row.maturesAt);
  const status: PlacementStatus =
    row.status === "Notice given" || row.status === "notice"
      ? "Notice given"
      : row.status === "Matured" || row.status === "matured"
        ? "Matured"
        : "Active";

  return {
    id: row.reference || row.id,
    name: row.name,
    term: row.term || `${row.tenureYears} yr${row.tenureYears === 1 ? "" : "s"}`,
    principalUsd: row.principal,
    currentUsd: row.current ?? row.principal,
    growthUsd: row.growth ?? 0,
    maturity: maturity.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    progress: row.progress,
    status,
    currency: row.currency,
    startDate: start.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    contractRate: row.rate,
    targetRange: `${row.rate - 2}–${row.rate + 2}% p.a.`,
    compounding: "Annual",
    noticePeriod: "90 days · principal only",
    earnedTodayUsd: 0,
    projectedMaturityUsd: row.projectedMaturity,
    daysLeft: row.daysLeft,
    startIso: row.startsAt.slice(0, 10),
    maturityIso: row.maturesAt.slice(0, 10),
    historyDays: Math.max(1, Math.round((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24))),
  };
}

export function pendingToPlacement(pending: PendingInvestment): Placement {
  return {
    id: pending.id,
    name: pending.name,
    term: `${pending.tenure} yr${pending.tenure === 1 ? "" : "s"}`,
    principalUsd: pending.principal,
    currentUsd: pending.principal,
    growthUsd: 0,
    maturity: pending.maturityLabel,
    progress: 1,
    status: "Active",
    currency: pending.currency,
    startDate: pending.startLabel,
    contractRate: pending.rate,
    targetRange: `${pending.rate - 2}–${pending.rate + 2}% p.a.`,
    compounding: "Annual",
    noticePeriod: "90 days · principal only",
    earnedTodayUsd: 0,
    projectedMaturityUsd: pending.projected,
    daysLeft: Math.max(pending.tenure * 365, 1),
    startIso: new Date().toISOString().slice(0, 10),
    maturityIso: new Date().toISOString().slice(0, 10),
    historyDays: 1,
  };
}
