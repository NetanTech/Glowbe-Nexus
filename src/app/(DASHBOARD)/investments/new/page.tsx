"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Modal, {
  ModalHeader,
  btnPrimary,
  btnSecondary,
} from "../../wallet/components/Modal";
import { Icon, type IconName } from "../../wallet/components/icons";
import { AuthApiError, fetchCurrentUser } from "@/src/lib/auth-api";
import { createInvestment } from "@/src/lib/investments-api";
import { fetchWallets } from "@/src/lib/wallet-api";
import { Flag, formatMoney, makeReference, type Currency } from "../../wallet/components/wallet-utils";
import { savePendingInvestment } from "../investments-data";

const VERIFY_COUNTRIES = ["Nigeria", "Ghana", "Kenya", "South Africa", "United Kingdom", "United States"];

const VERIFY_STEPS: { icon: IconName; title: string; sub: string }[] = [
  {
    icon: "id",
    title: "Your ID number",
    sub: "BVN or NIN for Nigeria · Passport or government ID for other countries",
  },
  {
    icon: "face",
    title: "A quick selfie",
    sub: "A short liveness check on your phone or webcam",
  },
  {
    icon: "checkCircle",
    title: "Get a decision",
    sub: "Most checks complete in minutes. We'll notify you either way.",
  },
];

type PortfolioId = "conservative" | "balanced" | "aggressive";
type Step = 1 | 2 | 3;
type VerifyPhase =
  | "intro"
  | "id"
  | "selfie"
  | "review"
  | "delayed"
  | "failed"
  | "limit"
  | "verified";

const VERIFY_ATTEMPTS_PER_MONTH = 3;

const VERIFY_FAIL_TIPS = [
  "Face a window or bright light, and avoid strong light behind you.",
  "Remove sunglasses, hats or anything covering your face.",
  "Hold your phone at eye level and follow the on-screen prompts.",
] as const;
type IdType = "BVN" | "NIN";

const STEPS = [
  { id: 1 as const, label: "Choose portfolio" },
  { id: 2 as const, label: "Amount & tenure" },
  { id: 3 as const, label: "Review & confirm" },
];

const PORTFOLIOS: {
  id: PortfolioId;
  name: string;
  description: string;
  range: string;
  rate: number;
  risk: string;
  riskBars: number;
  icon: ReactNode;
}[] = [
  {
    id: "conservative",
    name: "Conservative Growth",
    description: "Steady compounding with lower volatility.",
    range: "18–20% p.a.",
    rate: 19,
    risk: "Lower",
    riskBars: 1,
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
        <path
          d="M9 2.5 3.8 4.6v3.4c0 3.2 2.2 5.4 5.2 6.5 3-1.1 5.2-3.3 5.2-6.5V4.6L9 2.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="m6.6 8.7 1.6 1.6 3.2-3.3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "balanced",
    name: "Balanced Growth",
    description: "Balanced risk and return for medium horizons.",
    range: "20–24% p.a.",
    rate: 22,
    risk: "Moderate",
    riskBars: 2,
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
        <path
          d="M3.5 13.5V9.5M9 13.5V4.5M14.5 13.5v-6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "aggressive",
    name: "Aggressive Growth",
    description: "Higher target range with higher variance.",
    range: "34–39% p.a.",
    rate: 36,
    risk: "Higher",
    riskBars: 3,
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
        <path
          d="M3 12.5 7 8.5l2.5 2.5L15 5.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.5 5.5H15v3.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const MIN_INVEST: Record<Currency, number> = {
  USD: 500,
  NGN: 500_000,
};

const TENURES = [1, 2, 3, 4, 5] as const;
const START = new Date(2026, 10, 24);

function addYears(date: Date, years: number) {
  const next = new Date(date);
  next.setFullYear(next.getFullYear() + years);
  return next;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function compoundSeries(principal: number, ratePct: number, years: number) {
  const rate = ratePct / 100;
  return Array.from({ length: years }, (_, i) => {
    const year = i + 1;
    return { year, value: principal * Math.pow(1 + rate, year) };
  });
}

function parseAmount(raw: string) {
  const value = Number(raw.replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

/** Iconsax Linear: danger */
function DangerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 6v3.333"
        stroke="#D42620"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 14.273H3.96c-2.313 0-3.28-1.653-2.16-3.673L3.88 6.853l1.96-3.52c1.187-2.14 3.133-2.14 4.32 0l1.96 3.527 2.08 3.747c1.12 2.02.147 3.673-2.16 3.673H8v-.007Z"
        stroke="#D42620"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.996 11.333h.006"
        stroke="#D42620"
        strokeWidth="1.333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: empty-wallet-add */
function EmptyWalletAddIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M13.53 10.163c-.315.307-.495.75-.45 1.222.068.81.81 1.403 1.62 1.403H16.125v.892A2.82 2.82 0 0 1 13.305 16.5H5.723a3.72 3.72 0 0 0 .592-.705A3.71 3.71 0 0 0 6.75 14.25a3 3 0 0 0-3-3c-.705 0-1.358.248-1.875.66V8.633A2.82 2.82 0 0 1 4.695 5.813h8.61A2.82 2.82 0 0 1 16.125 8.633v1.08H14.61c-.42 0-.803.165-1.08.45Z"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.875 9.307V5.88c0-.892.548-1.688 1.38-2.003l5.955-2.25c.93-.352 1.928.338 1.928 1.335v2.85"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.919 10.478v1.545c0 .412-.33.75-.75.765H14.7c-.81 0-1.553-.593-1.62-1.403-.045-.473.135-.915.45-1.223.278-.285.66-.45 1.08-.45h1.56c.42.015.75.353.75.765Z"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.25 9h5.25"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.75 14.25c0 .563-.158 1.095-.435 1.545a2.95 2.95 0 0 1-.593.705A2.98 2.98 0 0 1 3.75 17.25a2.99 2.99 0 0 1-2.565-1.455A2.96 2.96 0 0 1 .75 14.25c0-.945.435-1.793 1.125-2.34A2.97 2.97 0 0 1 3.75 11.25c1.658 0 3 1.343 3 3Z"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.869 14.235H2.634M3.75 13.14v2.242"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function NewInvestmentPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [portfolioId, setPortfolioId] = useState<PortfolioId>("balanced");
  const [wallet, setWallet] = useState<Currency>("USD");
  const [balances, setBalances] = useState<Record<Currency, number>>({ USD: 0, NGN: 0 });
  const [identityReady, setIdentityReady] = useState(false);
  const [amountText, setAmountText] = useState("10000");
  const [tenure, setTenure] = useState<(typeof TENURES)[number]>(3);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyPhase, setVerifyPhase] = useState<VerifyPhase>("intro");
  const [verifyAttemptsLeft, setVerifyAttemptsLeft] = useState(VERIFY_ATTEMPTS_PER_MONTH);
  const [successOpen, setSuccessOpen] = useState(false);
  const [verifyCountry, setVerifyCountry] = useState("Nigeria");
  const [idType, setIdType] = useState<IdType>("BVN");
  const [idNumber, setIdNumber] = useState("22213344471");
  const [dob, setDob] = useState("1992-08-14");
  const [consent, setConsent] = useState(true);
  const [verifiedAt, setVerifiedAt] = useState<Date | null>(null);
  // Read the clock after mount. Next.js cacheComponents forbids current time during prerender.
  const [now, setNow] = useState<Date | null>(null);
  const [investmentRef, setInvestmentRef] = useState("");
  const [investPending, setInvestPending] = useState(false);
  const [investError, setInvestError] = useState("");
  const [acks, setAcks] = useState({ maturity: false, earlyExit: false, terms: false });

  useEffect(() => {
    setNow(new Date());
    let active = true;
    (async () => {
      try {
        const [wallets, user] = await Promise.all([fetchWallets(), fetchCurrentUser()]);
        if (!active) return;
        const next: Record<Currency, number> = { USD: 0, NGN: 0 };
        for (const row of wallets) {
          if (row.currency === "USD" || row.currency === "NGN") next[row.currency] = Number(row.available) || 0;
        }
        setBalances(next);
        if (user?.identity_submitted_at) {
          setIdentityReady(true);
          setVerifiedAt(new Date(user.identity_submitted_at));
        }
      } catch {
        // keep zeros; confirm will surface API errors
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const portfolio = PORTFOLIOS.find((p) => p.id === portfolioId) ?? PORTFOLIOS[1];
  const available = balances[wallet];
  const minInvest = MIN_INVEST[wallet];
  const principal = parseAmount(amountText);
  const belowMinimum = principal > 0 && principal < minInvest;
  const overBalance = principal > available;
  const minShortfall = belowMinimum ? minInvest - principal : 0;
  const balanceShortfall = overBalance ? principal - available : 0;
  const meetsMinimum = principal >= minInvest;
  const series = useMemo(
    () => (meetsMinimum ? compoundSeries(principal, portfolio.rate, tenure) : []),
    [meetsMinimum, principal, portfolio.rate, tenure],
  );
  const projected = series[series.length - 1]?.value ?? principal;
  const gain = projected - principal;
  const gainPct = principal > 0 ? (gain / principal) * 100 : 0;
  const maturity = addYears(START, tenure);
  const maturityLabel = formatDate(maturity);
  const maxBar = Math.max(...series.map((s) => s.value), 1);
  const canContinue = meetsMinimum && principal <= available;
  const balanceAfter = available - principal;
  const canConfirm = acks.maturity && acks.earlyExit && acks.terms;
  const idDigits = idNumber.replace(/\D/g, "");
  const canContinueToSelfie = consent && idDigits.length === 11 && Boolean(dob);

  const formattedId = useMemo(() => {
    const d = idDigits.slice(0, 11);
    if (d.length <= 4) return d;
    if (d.length <= 7) return `${d.slice(0, 4)} ${d.slice(4)}`;
    return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  }, [idDigits]);

  const verifiedDecisionLabel = useMemo(() => {
    const at = verifiedAt ?? now ?? START;
    return (
      at.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) +
      ", " +
      at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }) +
      " WAT"
    );
  }, [verifiedAt, now]);

  const reviewProgress = useMemo(() => {
    const selfieAt = verifiedAt ?? now ?? START;
    const idAt = new Date(selfieAt.getTime() - 2 * 60 * 1000);
    const datePart = idAt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const idTime = idAt.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const selfieTime = selfieAt.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const ending = idDigits.slice(-4) || "4471";
    return {
      idLine: `${idType} ending ${ending} · ${datePart}, ${idTime}`,
      selfieLine: `Completed · ${selfieTime}`,
    };
  }, [verifiedAt, now, idDigits, idType]);

  const delayedProgress = useMemo(() => {
    const clock = now ?? START;
    const submittedAt = verifiedAt ?? new Date(clock.getTime() - 3 * 60 * 60 * 1000);
    const submittedLabel =
      submittedAt.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) +
      ", " +
      submittedAt.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    const hoursAgo = Math.max(
      1,
      Math.round((clock.getTime() - submittedAt.getTime()) / (1000 * 60 * 60)),
    );
    return {
      submittedLabel,
      waitingLine: `Submitted ${hoursAgo} hour${hoursAgo === 1 ? "" : "s"} ago · we're retrying automatically`,
    };
  }, [verifiedAt, now]);

  const limitDetails = useMemo(() => {
    const lastAt = verifiedAt ?? now ?? START;
    const nextAt = new Date(lastAt);
    nextAt.setDate(nextAt.getDate() + 26);
    const lastLabel = lastAt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const nextLabel = nextAt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const caseRef = `KYC-${(investmentRef || "77310").replace(/\D/g, "").slice(-5) || "77310"}`;
    return {
      lastAttempt: `${lastLabel} · Selfie not clear`,
      nextAttempt: nextLabel,
      caseRef,
    };
  }, [verifiedAt, now, investmentRef]);

  function setMax() {
    setAmountText(available.toFixed(2));
  }

  function openReview() {
    setAcks({ maturity: false, earlyExit: false, terms: false });
    setStep(3);
    setReviewOpen(true);
  }

  function closeReview() {
    setReviewOpen(false);
    setStep(2);
  }

  function toggleAck(key: keyof typeof acks) {
    setAcks((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function placeInvestment(ref: string) {
    setInvestPending(true);
    setInvestError("");
    try {
      const result = await createInvestment({
        portfolioId: portfolio.id,
        currency: wallet,
        principal,
        tenureYears: tenure,
        reference: ref,
      });
      if (result.wallets) {
        const next = { ...balances };
        for (const row of result.wallets) {
          if (row.currency === "USD" || row.currency === "NGN") next[row.currency] = Number(row.available) || 0;
        }
        setBalances(next);
      }
      const createdRef = result.investment.reference || ref;
      setInvestmentRef(createdRef);
      savePendingInvestment({
        id: createdRef,
        name: portfolio.name,
        principal,
        currency: wallet,
        tenure,
        rate: portfolio.rate,
        projected,
        startLabel: formatDate(START),
        maturityLabel,
      });
      setReviewOpen(false);
      setVerifyOpen(false);
      setVerifyPhase("intro");
      setSuccessOpen(true);
    } catch (err) {
      setInvestError(err instanceof AuthApiError || err instanceof Error ? err.message : "Could not invest");
    } finally {
      setInvestPending(false);
    }
  }

  function confirmInvest() {
    const ref = investmentRef || makeReference("INV");
    if (!investmentRef) setInvestmentRef(ref);
    setInvestError("");
    setReviewOpen(false);

    // Identity already captured at signup → debit wallet immediately.
    if (identityReady) {
      void placeInvestment(ref);
      return;
    }

    setVerifyOpen(true);
    if (verifyAttemptsLeft <= 0) {
      setVerifyPhase("limit");
      return;
    }
    setVerifyPhase("intro");
  }

  function closeVerify() {
    setVerifyOpen(false);
    setVerifyPhase("intro");
    router.push("/investments");
  }

  function finishVerification() {
    // Delayed edge: details were submitted ~3 hours ago (matches Figma copy).
    setVerifiedAt(new Date(Date.now() - 3 * 60 * 60 * 1000));
    const ref = investmentRef || makeReference("INV");
    if (!investmentRef) setInvestmentRef(ref);
    savePendingInvestment({
      id: ref,
      name: portfolio.name,
      principal,
      currency: wallet,
      tenure,
      rate: portfolio.rate,
      projected,
      startLabel: formatDate(START),
      maturityLabel,
    });
    setVerifyPhase("delayed");
  }

  function failVerification() {
    const next = Math.max(0, verifyAttemptsLeft - 1);
    setVerifyAttemptsLeft(next);
    setVerifyPhase(next === 0 ? "limit" : "failed");
  }

  function leaveVerify(path: string) {
    setVerifyOpen(false);
    setVerifyPhase("intro");
    router.push(path);
  }

  function retryVerification() {
    if (verifyAttemptsLeft <= 0) {
      setVerifyPhase("limit");
      return;
    }
    setVerifyPhase("selfie");
  }

  function openSuccess() {
    const ref = investmentRef || makeReference("INV");
    if (!investmentRef) setInvestmentRef(ref);
    void placeInvestment(ref);
  }

  function closeSuccess() {
    setSuccessOpen(false);
    router.push(investmentRef ? `/investments/${investmentRef}` : "/investments");
  }

  function formatDobDisplay(value: string) {
    if (!value) return "";
    const [y, m, d] = value.split("-");
    if (!y || !m || !d) return value;
    return `${d} / ${m} / ${y}`;
  }

  return (
    <div className="w-full min-w-0 max-w-full pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            New investment
          </h1>
          <p className="mt-1 max-w-xl text-[13px] text-[#8B93A1]">
            Choose a portfolio, amount and tenure. You can review everything before confirming.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/investments")}
          className="rounded-lg border border-[#E7EAF0] bg-white px-4 py-2 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
        >
          Cancel
        </button>
      </div>

      <ol className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        {STEPS.map((item, index) => {
          const active = step === item.id;
          const done = step > item.id;
          const prevDone = index > 0 && step > STEPS[index - 1].id;
          return (
            <li key={item.id} className="flex items-center gap-2 sm:gap-3">
              {index > 0 ? (
                <span
                  className={`hidden h-0.5 w-6 sm:block sm:w-10 ${
                    prevDone || active ? "bg-[#23406A]" : "bg-[#E7EAF0]"
                  }`}
                />
              ) : null}
              <button
                type="button"
                onClick={() => {
                  if (item.id < step || (item.id === 2 && portfolioId) || item.id === 1) {
                    setStep(item.id);
                  }
                }}
                className="flex items-center gap-2"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-semibold ${
                    done || active
                      ? "bg-[#23406A] text-white"
                      : "bg-[#F2F4F7] text-[#98A2B3]"
                  }`}
                >
                  {done ? (
                    <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white text-[#23406A]">
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden>
                        <path
                          d="m2.5 6.2 2.4 2.4 4.6-5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  ) : (
                    item.id
                  )}
                </span>
                <span
                  className={`text-[13px] ${
                    active
                      ? "font-semibold text-[#1B2430]"
                      : done
                        ? "font-medium text-[#1B2430]"
                        : "font-medium text-[#8B93A1]"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid w-full min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.9fr)]">
        <div className="min-w-0 space-y-8">
          <section className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[14px] font-semibold text-[#1B2430]">
                <span className="text-[#23406A]">1.</span> Choose a growth portfolio
              </h2>
              <button
                type="button"
                className="text-[13px] font-medium text-[#23406A] hover:underline"
              >
                Compare portfolios
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PORTFOLIOS.map((item) => {
                const selected = item.id === portfolioId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPortfolioId(item.id);
                      setStep(1);
                    }}
                    className={`box-border flex min-h-[200px] w-full flex-col rounded-xl border bg-white p-3.5 text-left transition-colors sm:min-h-[240px] ${
                      selected
                        ? "border-[#1B2838] shadow-[inset_0_0_0_1px_#1B2838]"
                        : "border-[#E7E7E7] hover:border-[#C9D0DA]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${
                          selected ? "bg-[#1B2838] text-white" : "bg-[#F2F4F7] text-[#475467]"
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected ? "border-[#1B2838] bg-[#1B2838]" : "border-[#D0D5DD] bg-white"
                        }`}
                        aria-hidden
                      >
                        {selected ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                      </span>
                    </div>

                    <p className="mt-4 text-[14px] font-semibold text-[#1B2430]">{item.name}</p>
                    <p className="mt-1 text-[12px] leading-snug text-[#667085]">{item.description}</p>

                    <div className="mt-auto space-y-2.5 border-t border-[#F2F4F7] pt-3 text-[12px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#8B93A1]">Target range</span>
                        <span className="font-medium text-[#1B2430]">{item.range}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#8B93A1]">Contract rate</span>
                        <span className="font-medium text-[#1B2430]">{item.rate}% p.a.</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#8B93A1]">Risk level</span>
                        <span className="flex items-center gap-1.5 font-medium text-[#1B2430]">
                          <span className="flex items-end gap-0.5" aria-hidden>
                            {[1, 2, 3].map((bar) => (
                              <span
                                key={bar}
                                className={`w-1 rounded-sm ${
                                  bar <= item.riskBars ? "bg-[#1B2838]" : "bg-[#E7E7E7]"
                                }`}
                                style={{ height: `${6 + bar * 3}px` }}
                              />
                            ))}
                          </span>
                          {item.risk}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="min-w-0 rounded-xl border border-[#E7E7E7] bg-white p-4 sm:p-5">
            <section className="min-w-0">
              <h2 className="text-[14px] font-semibold text-[#1B2430]">
                <span className="text-[#23406A]">2.</span> Amount &amp; tenure
              </h2>

              <p className="mt-4 text-[12px] font-medium text-[#667085]">Fund from</p>
              <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
                {(["USD", "NGN"] as const).map((c) => {
                  const selected = wallet === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setWallet(c);
                        setStep(2);
                        if (amountText === "") setAmountText("10000");
                      }}
                      className={`flex min-w-0 items-center justify-between gap-3 rounded-[10px] border px-3 py-3 text-left transition-colors sm:px-4 ${
                        selected
                          ? "border-[#1B2838] bg-[#F7F9FC] shadow-[inset_0_0_0_1px_#1B2838]"
                          : "border-[#E7E7E7] hover:border-[#C9D0DA]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Flag currency={c} size={20} />
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#1B2430]">
                            {c} wallet
                          </span>
                          <span className="block truncate text-[11px] text-[#8B93A1]">
                            {formatMoney(balances[c], c)} available
                          </span>
                        </span>
                      </span>
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected ? "border-[#1B2838] bg-[#1B2838]" : "border-[#D0D5DD]"
                        }`}
                      >
                        {selected ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex min-w-0 flex-col gap-2">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <p className="text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                    Amount to invest
                  </p>
                  <p className="text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                    Minimum {wallet === "USD" ? "$500" : "₦500,000"} · No maximum
                  </p>
                </div>
                <div
                  className={`flex h-[60px] min-w-0 items-center gap-2 rounded-[10px] bg-white px-3 sm:px-4 ${
                    belowMinimum || overBalance
                      ? "border-[1.5px] border-[#D42620]"
                      : "border border-[#E7E7E7] focus-within:border-[#2A446B]"
                  }`}
                >
                  <span className="shrink-0 text-[22px] font-semibold leading-9 tracking-[-0.48px] text-[#6C6C6C] sm:text-[24px]">
                    {wallet === "USD" ? "$" : "₦"}
                  </span>
                  <input
                    inputMode="decimal"
                    value={amountText}
                    onChange={(e) => {
                      setAmountText(e.target.value.replace(/[^\d.]/g, ""));
                      setStep(2);
                    }}
                    placeholder="0.00"
                    className="min-w-0 flex-1 bg-transparent text-[22px] font-semibold leading-9 tracking-[-0.48px] text-black outline-none sm:text-[24px]"
                  />
                  <button
                    type="button"
                    onClick={setMax}
                    className="shrink-0 rounded-lg border border-[#E7E7E7] bg-white px-3 py-2 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9] sm:px-4"
                  >
                    Max
                  </button>
                </div>

                {belowMinimum ? (
                  <div className="flex items-start gap-1.5">
                    <span className="mt-0.5 shrink-0">
                      <DangerIcon />
                    </span>
                    <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#C1231D]">
                      The minimum for {wallet} placements is {formatMoney(minInvest, wallet)}.
                      Increase your amount by {formatMoney(minShortfall, wallet)} to continue.
                    </p>
                  </div>
                ) : null}

                {overBalance ? (
                  <>
                    <div className="flex items-start gap-1.5">
                      <span className="mt-0.5 shrink-0">
                        <DangerIcon />
                      </span>
                      <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#C1231D]">
                        This is more than your available {wallet} balance of{" "}
                        {formatMoney(available, wallet)}.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 rounded-[10px] bg-[#FBE9E9] px-3.5 py-3">
                      <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-white">
                        <EmptyWalletAddIcon />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold tracking-[-0.28px] text-black">
                          Add {formatMoney(balanceShortfall, wallet)} to invest this amount
                        </p>
                        <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
                          Funds in your {wallet === "USD" ? "NGN" : "USD"} wallet can&apos;t be used
                          for a {wallet} investment. There&apos;s no currency conversion between
                          wallets.
                        </p>
                      </div>
                      <Link
                        href="/wallet"
                        className="inline-flex shrink-0 items-center rounded-lg bg-[#2A446B] px-4 py-2 text-[14px] font-medium tracking-[-0.28px] text-white transition-colors hover:bg-[#1F3454]"
                      >
                        Fund wallet
                      </Link>
                    </div>
                  </>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  {(wallet === "USD"
                    ? [1000, 5000, 10000, 25000]
                    : [500000, 1000000, 5000000, 10000000]
                  ).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmountText(String(preset));
                        setStep(2);
                      }}
                      className={`rounded-full px-2.5 py-1 text-[12px] font-medium tracking-[-0.24px] transition-colors ${
                        principal === preset
                          ? "bg-[#EAECF0] text-[#2A446B]"
                          : "bg-[#F9F9F9] text-[#505050] hover:bg-[#EAECF0]"
                      }`}
                    >
                      {formatMoney(preset, wallet)}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-5 text-[12px] font-medium text-[#667085]">Tenure</p>
              <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
                {TENURES.map((years) => {
                  const selected = tenure === years;
                  const matures = addYears(START, years);
                  const maturesLabel = matures.toLocaleDateString("en-GB", {
                    month: "short",
                    year: "numeric",
                  });
                  return (
                    <button
                      key={years}
                      type="button"
                      onClick={() => {
                        setTenure(years);
                        setStep(2);
                      }}
                      className={`min-w-0 rounded-xl border px-2 py-3 text-center transition-colors sm:px-3 ${
                        selected
                          ? "border-[#1B2838] bg-[#F7F9FC] text-[#1B2430] shadow-[inset_0_0_0_1px_#1B2838]"
                          : "border-[#E7E7E7] bg-white text-[#1B2430] hover:border-[#C9D0DA]"
                      }`}
                    >
                      <span className="block text-[13px] font-semibold">
                        {years} {years === 1 ? "year" : "years"}
                      </span>
                      <span
                        className={`mt-1 block text-[11px] ${
                          selected ? "text-[#667085]" : "text-[#8B93A1]"
                        }`}
                      >
                        Matures {maturesLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="mt-5 flex items-start gap-3 rounded-[10px] bg-[#FEF6E9] p-4 text-[12px] leading-relaxed text-[#9B7336]">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#9B7336] text-[11px] font-bold text-[#9B7336]">
                !
              </span>
              <div>
                <p className="font-semibold text-[#9B7336]">How early exit works</p>
                <p className="mt-1">
                  Funds moved from your wallet into an investment are locked until maturity. Early
                  exit may forfeit accrued growth and can include an exit fee. Review the contract
                  terms before you confirm.
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="min-w-0 xl:sticky xl:top-4">
          <div className="min-w-0 rounded-xl border border-[#E7E7E7] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-[#1B2430]">Your projection</h2>
              <span className="rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[11px] font-medium text-[#667085]">
                Illustrative
              </span>
            </div>

            <div className="mt-4 rounded-[10px] bg-[#2A446B] p-4 text-white">
              <p className="text-[12px] text-[#B8C5D6]">Projected value at maturity</p>
              {meetsMinimum ? (
                <>
                  <p className="mt-1.5 text-[28px] font-semibold tracking-tight">
                    {formatMoney(projected, wallet)}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#1E3354] px-2.5 py-1 text-[12px] font-medium text-white">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/80">
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden>
                        <path
                          d="M6 9.5V2.5M6 2.5 3.5 5M6 2.5 8.5 5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    +{formatMoney(Math.max(gain, 0), wallet)} • +{Math.max(gainPct, 0).toFixed(2)}%
                  </span>
                </>
              ) : (
                <p className="mt-3 text-[14px] font-medium text-[#D0D5DD]">
                  Enter at least {formatMoney(minInvest, wallet)}
                </p>
              )}
            </div>

            <dl className="mt-5 space-y-3 text-[13px]">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">Portfolio</dt>
                <dd className="text-right font-medium text-[#1B2430]">{portfolio.name}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">Principal</dt>
                <dd className="text-right font-medium text-[#1B2430]">
                  {formatMoney(principal, wallet)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">Contract rate</dt>
                <dd className="max-w-[58%] text-right font-medium text-[#1B2430]">
                  {portfolio.rate}% p.a., compounded annually
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">Tenure</dt>
                <dd className="text-right font-medium text-[#1B2430]">
                  {tenure} {tenure === 1 ? "year" : "years"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">Start date</dt>
                <dd className="text-right font-medium text-[#1B2430]">{formatDate(START)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">Maturity date</dt>
                <dd className="text-right font-medium text-[#1B2430]">{formatDate(maturity)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">Currency</dt>
                <dd className="text-right font-medium text-[#1B2430]">
                  {wallet} <span className="font-normal">(stays {wallet} for life)</span>
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-[#E7E7E7] pt-5">
              <p className="text-[13px] font-medium text-[#1B2430]">Year-by-year (illustrative)</p>
              <div className="mt-3 space-y-3">
                {series.map((row, index) => {
                  const width = Math.max((row.value / maxBar) * 100, 8);
                  const isFinal = index === series.length - 1;
                  return (
                    <div key={row.year} className="flex items-center gap-3">
                      <span className="w-12 shrink-0 text-[12px] text-[#8B93A1]">
                        Year {row.year}
                      </span>
                      <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#EEF0F4]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${width}%`,
                            backgroundColor: isFinal ? "#2B446C" : "#9DA9B7",
                          }}
                        />
                      </div>
                      <span className="w-[72px] shrink-0 truncate text-right text-[11px] font-medium tabular-nums text-[#1B2430] sm:w-[88px] sm:text-[12px]">
                        {formatMoney(row.value, wallet)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={!canContinue}
              onClick={openReview}
              className="mt-5 w-full rounded-lg bg-[#2B446C] px-4 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#23406A] disabled:cursor-not-allowed disabled:bg-[#B8C0CC]"
            >
              Continue to review
            </button>
            <p className="mt-3 text-[11px] leading-relaxed text-[#98A2B3]">
              Figures are illustrative projections using the midpoint of the portfolio&apos;s target
              annual growth objective, shown to demonstrate the potential effect of long-term
              compounding. Trading forex involves significant risk. Past performance is not a
              guarantee of future results.
            </p>
          </div>
        </aside>
      </div>

      {reviewOpen ? (
        <Modal label="Review your investment" onClose={closeReview} width="max-w-[560px]">
          <ModalHeader
            title="Review your investment"
            subtitle="Check the details carefully. Your funds are locked until maturity."
            onClose={closeReview}
          />

          <div className="rounded-xl bg-[#F6F7F9] p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#2A446B] text-white">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                    <path
                      d="M10 2.4 4.4 4.5v4.1c0 3.55 2.45 6 5.6 7.2 3.15-1.2 5.6-3.65 5.6-7.2V4.5L10 2.4Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M10 7.15a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Zm-1.1 3.55h2.2L10.55 13.4h-1.1L8.9 10.7Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#1B2430]">{portfolio.name}</p>
                  <p className="mt-0.5 text-[12px] text-[#8B93A1]">
                    {portfolio.rate}% p.a. contract rate • Annual compounding
                  </p>
                </div>
              </div>
              <p className="shrink-0 text-right text-[16px] font-semibold tracking-tight text-[#1B2430]">
                {formatMoney(principal, wallet)}
                <span className="mt-0.5 block text-[11px] font-normal text-[#8B93A1]">
                  from {wallet} wallet
                </span>
              </p>
            </div>

            <dl className="mt-4 space-y-3 border-t border-[#E7E7E7] pt-4 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Tenure</dt>
                <dd className="font-medium text-[#1B2430]">
                  {tenure} {tenure === 1 ? "year" : "years"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Start date</dt>
                <dd className="font-medium text-[#1B2430]">{formatDate(START)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Maturity date</dt>
                <dd className="font-medium text-[#1B2430]">{maturityLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Projected value at maturity</dt>
                <dd className="font-semibold text-[#1B2430]">{formatMoney(projected, wallet)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Available balance after</dt>
                <dd className="font-medium text-[#1B2430]">{formatMoney(balanceAfter, wallet)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-5">
            <p className="text-[14px] font-semibold text-[#1B2430]">Before you confirm</p>
            <div className="mt-3.5 space-y-3.5">
              {(
                [
                  {
                    key: "maturity" as const,
                    label: (
                      <>
                        I understand no interest is paid before the maturity date ({maturityLabel}).
                      </>
                    ),
                  },
                  {
                    key: "earlyExit" as const,
                    label: (
                      <>
                        I understand that exiting early requires 90 days&apos; notice, returns my
                        principal only, and forfeits all accrued growth.
                      </>
                    ),
                  },
                  {
                    key: "terms" as const,
                    label: (
                      <>
                        I have read the{" "}
                        <a
                          href="#"
                          className="font-medium text-[#2A446B] underline underline-offset-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Risk Disclosure
                        </a>{" "}
                        and{" "}
                        <a
                          href="#"
                          className="font-medium text-[#2A446B] underline underline-offset-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Investment Terms
                        </a>
                        .
                      </>
                    ),
                  },
                ] as const
              ).map((item) => {
                const checked = acks[item.key];
                return (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-start gap-3"
                    onClick={(e) => {
                      e.preventDefault();
                      toggleAck(item.key);
                    }}
                  >
                    <span
                      role="checkbox"
                      aria-checked={checked}
                      className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                        checked
                          ? "border-[#2A446B] bg-[#2A446B] text-white"
                          : "border-[#D0D5DD] bg-white"
                      }`}
                    >
                      {checked ? (
                        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                          <path
                            d="m2.5 6.2 2.4 2.4 4.6-5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : null}
                    </span>
                    <span className="text-[13px] leading-relaxed text-[#344054]">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#F6F7F9] px-3.5 py-3.5 text-[12px] leading-relaxed text-[#667085]">
            <span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-[#98A2B3] text-[10px] font-semibold text-[#667085]">
              i
            </span>
            <p>
              Projected figures are illustrative and not guaranteed. Trading forex involves
              significant risk. Past performance is not a guarantee of future results.
            </p>
          </div>

          {investError ? <p className="mt-4 text-[13px] text-red-600">{investError}</p> : null}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={closeReview} className={btnSecondary} disabled={investPending}>
              Back
            </button>
            <button
              type="button"
              disabled={!canConfirm || investPending}
              onClick={confirmInvest}
              className={btnPrimary}
            >
              {investPending ? "Investing..." : `Confirm & invest ${formatMoney(principal, wallet)}`}
            </button>
          </div>
          <p className="mt-2.5 text-center text-[11px] text-[#98A2B3]">
            Confirm is enabled once all three boxes are ticked.
          </p>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "intro" ? (
        <Modal label="One quick step before you invest" onClose={closeVerify} width="max-w-[480px]">
          <div className="mb-4 flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF0F4] text-[#1B2430]">
              <Icon name="shield" size={20} />
            </span>
            <button
              type="button"
              onClick={closeVerify}
              aria-label="Close"
              className="rounded-lg p-1 hover:bg-[#F2F4F7]"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <h2 className="text-[20px] font-semibold tracking-tight text-[#1B2430]">
            One quick step before you invest
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#8B93A1]">
            We need to verify your identity before your first investment. You only do this once,
            and your funds stay safe in your wallet until you&apos;re done.
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EEF0F4] px-3 py-1 text-[10px] text-[#1B2430]">
            <Icon name="clock" size={11} />
            Takes about 3 minutes
          </span>

          <ul className="mt-5 space-y-4">
            {VERIFY_STEPS.map((item) => (
              <li key={item.title} className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#1B2430]">
                  <Icon name={item.icon} size={16} />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-[#1B2430]">{item.title}</p>
                  <p className="text-[10px] text-[#8B93A1]">{item.sub}</p>
                </div>
              </li>
            ))}
          </ul>

          <label className="mt-5 block">
            <span className="text-[12px] font-medium text-[#1B2430]">Country of your ID</span>
            <span className="relative mt-2 block">
              <select
                value={verifyCountry}
                onChange={(e) => setVerifyCountry(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#E7EAF0] bg-white px-4 py-3 text-[13px] text-[#1B2430] outline-none focus:border-[#23406A]"
              >
                {VERIFY_COUNTRIES.map((country) => (
                  <option key={country}>{country}</option>
                ))}
              </select>
              <Icon
                name="chevron"
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8B93A1]"
              />
            </span>
          </label>

          <div className="my-4 rounded-lg bg-[#EEF0F4] px-3.5 py-3">
            <p className="flex items-center gap-2 text-[12px] font-medium text-[#1B2430]">
              <Icon name="lock" size={13} />
              Who handles your data
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#3B4656]">
              Verification is processed by Dojah, our identity partner. Your ID documents and selfie
              stay with Dojah. Glowbe Nexus only keeps the verification result and reference.
            </p>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={closeVerify} className={btnSecondary}>
              I&apos;ll do this later
            </button>
            <button type="button" onClick={() => setVerifyPhase("id")} className={btnPrimary}>
              Start verification
            </button>
          </div>
          <p className="mt-4 text-center text-[10px] text-[#8B93A1]">
            Your investment of {formatMoney(principal, wallet)} is saved. We&apos;ll bring you back
            to it once you&apos;re verified.
          </p>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "id" ? (
        <Modal label="Verify your identity" onClose={closeVerify} width="max-w-[540px]">
          <div className="flex flex-col gap-[18px]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[20px] font-semibold tracking-tight text-[#1B2430]">
                Verify your identity
              </h2>
              <p className="mt-1 text-[13px] text-[#8B93A1]">Step 1 of 2 · Your ID details</p>
            </div>
            <button
              type="button"
              onClick={closeVerify}
              aria-label="Close"
              className="rounded-lg p-1 text-[#1B2430] hover:bg-[#F2F4F7]"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="flex gap-1.5">
            <div className="h-1 flex-1 rounded-full bg-[#2A446B]" />
            <div className="h-1 flex-1 rounded-full bg-[#E7EAF0]" />
          </div>

          <label className="block">
            <span className="text-[12px] font-medium text-[#1B2430]">Country of your ID</span>
            <span className="relative mt-2 flex items-center gap-2 rounded-xl border border-[#E7EAF0] bg-white px-3.5 py-3">
              {verifyCountry === "Nigeria" ? <Flag currency="NGN" size={20} /> : null}
              <select
                value={verifyCountry}
                onChange={(e) => setVerifyCountry(e.target.value)}
                className="min-w-0 flex-1 appearance-none bg-transparent text-[13px] text-[#1B2430] outline-none"
              >
                {VERIFY_COUNTRIES.map((country) => (
                  <option key={country}>{country}</option>
                ))}
              </select>
              <Icon name="chevron" size={16} className="pointer-events-none text-[#8B93A1]" />
            </span>
          </label>

          <div>
            <p className="text-[12px] font-medium text-[#1B2430]">ID type</p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {(
                [
                  { id: "BVN" as const, title: "BVN", sub: "Bank Verification Number" },
                  { id: "NIN" as const, title: "NIN", sub: "National Identity Number" },
                ] as const
              ).map((option) => {
                const selected = idType === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setIdType(option.id)}
                    className={`rounded-xl px-3.5 py-3 text-left transition-colors ${
                      selected
                        ? "border-2 border-[#2A446B] bg-[#F7F9FC]"
                        : "border border-[#E7EAF0] bg-white hover:border-[#C9D0DA]"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[#1B2430]">{option.title}</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                          selected ? "border-[#2A446B]" : "border-[#D0D5DD]"
                        }`}
                      >
                        {selected ? <span className="h-2 w-2 rounded-full bg-[#2A446B]" /> : null}
                      </span>
                    </span>
                    <span className="mt-1 block text-[11px] text-[#8B93A1]">{option.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="text-[12px] font-medium text-[#1B2430]">{idType}</span>
            <input
              value={formattedId}
              onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, "").slice(0, 11))}
              inputMode="numeric"
              className="mt-2 w-full rounded-xl border-2 border-[#2A446B] bg-white px-4 py-3 text-[14px] text-[#1B2430] outline-none focus:border-[#23406A]"
              placeholder="2221 334 4471"
            />
            <span className="mt-1.5 block text-[11px] text-[#8B93A1]">
              11 digits. Dial *565*0# from your registered phone number if you don&apos;t know it.
            </span>
          </label>

          <label className="block">
            <span className="text-[12px] font-medium text-[#1B2430]">Date of birth</span>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-2 w-full rounded-xl border-2 border-[#2A446B] bg-white px-4 py-3 text-[14px] text-[#1B2430] outline-none focus:border-[#23406A] [color-scheme:light]"
              aria-label="Date of birth"
            />
            <span className="mt-1.5 block text-[11px] text-[#8B93A1]">
              Must match the date on your {idType} record. Example: {formatDobDisplay(dob)}
            </span>
          </label>

          <label
            className="flex cursor-pointer items-start gap-3"
            onClick={(e) => {
              e.preventDefault();
              setConsent((v) => !v);
            }}
          >
            <span
              role="checkbox"
              aria-checked={consent}
              className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border ${
                consent ? "border-[#2A446B] bg-[#2A446B] text-white" : "border-[#D0D5DD] bg-white"
              }`}
            >
              {consent ? (
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path
                    d="m2.5 6.2 2.4 2.4 4.6-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </span>
            <span className="text-[12px] leading-relaxed text-[#344054]">
              I agree that Dojah may process my ID details and selfie to verify my identity for
              Glowbe Nexus. My documents stay with Dojah.
            </span>
          </label>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#F0F4F8] px-3.5 py-3 text-[12px] leading-relaxed text-[#344054]">
            <Icon name="info" size={14} className="mt-0.5 shrink-0 text-[#2A446B]" />
            <p>
              International users can verify with a passport or government ID. Choose your country
              above to see the options.
            </p>
          </div>

          <button
            type="button"
            disabled={!canContinueToSelfie}
            onClick={() => setVerifyPhase("selfie")}
            className={btnPrimary}
          >
            Continue to selfie
          </button>
          </div>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "selfie" ? (
        <Modal label="Take a quick selfie" onClose={closeVerify} width="max-w-[540px]">
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight text-[#1B2430]">
                  Take a quick selfie
                </h2>
                <p className="mt-1 text-[13px] text-[#8B93A1]">
                  Step 2 of 2 · This confirms it&apos;s really you
                </p>
              </div>
              <button
                type="button"
                onClick={closeVerify}
                aria-label="Close"
                className="rounded-lg p-1 text-[#1B2430] hover:bg-[#F2F4F7]"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div className="flex gap-1.5">
              <div className="h-1 flex-1 rounded-full bg-[#2A446B]" />
              <div className="h-1 flex-1 rounded-full bg-[#2A446B]" />
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-[#1A1A1A] aspect-[5/4]">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative flex h-[78%] w-[56%] items-center justify-center">
                  <div className="absolute inset-0 rounded-[50%] border-[2.5px] border-dashed border-[#32D583]" />
                  <svg
                    viewBox="0 0 120 160"
                    className="relative h-[70%] w-auto text-[#3A3A3A]"
                    aria-hidden
                  >
                    <ellipse cx="60" cy="48" rx="28" ry="32" fill="currentColor" />
                    <path
                      d="M20 150c4-36 20-58 40-58s36 22 40 58"
                      fill="currentColor"
                    />
                  </svg>
                </div>
              </div>

              <span className="absolute left-1/2 top-3.5 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#ECFDF3] px-3 py-1.5 text-[12px] font-medium text-[#027A48]">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3" />
                  <path
                    d="m4.4 7.1 1.7 1.7 3.5-3.6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Great, hold still
              </span>

              <span className="absolute bottom-3 right-3 rounded-md bg-black/55 px-2 py-1 text-[10px] font-medium text-white/90">
                Secured by Dojah
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="flex flex-col items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2F4F7] text-[#1B2430]">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
                    <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.4" />
                    <path
                      d="M9 1.8v1.8M9 14.4v1.8M1.8 9H3.6M14.4 9h1.8M3.6 3.6l1.3 1.3M13.1 13.1l1.3 1.3M14.4 3.6l-1.3 1.3M4.9 13.1l-1.3 1.3"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <p className="max-w-[96px] text-[12px] leading-snug text-[#667085]">
                  Find good, even light
                </p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2F4F7] text-[#1B2430]">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
                    <circle cx="5" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
                    <circle cx="13" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M7.5 10h3M2.5 10H1.5M16.5 10h-1" stroke="currentColor" strokeWidth="1.4" />
                    <path
                      d="m5.5 3.5 7 11M12.5 3.5l-7 11"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <p className="max-w-[96px] text-[12px] leading-snug text-[#667085]">
                  Remove glasses or hats
                </p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2F4F7] text-[#1B2430]">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
                    <rect
                      x="5"
                      y="1.5"
                      width="8"
                      height="15"
                      rx="1.8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <path d="M8 13.5h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </span>
                <p className="max-w-[96px] text-[12px] leading-snug text-[#667085]">
                  Hold camera at eye level
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button" className={btnSecondary}>
                Use my phone instead
              </button>
              <button type="button" onClick={finishVerification} className={btnPrimary}>
                Capture selfie
              </button>
            </div>

            <p className="text-center text-[11px] leading-relaxed text-[#98A2B3]">
              Camera access is only used for this check. Your selfie is sent to Dojah and isn&apos;t
              stored by Glowbe Nexus.
            </p>
          </div>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "review" ? (
        <Modal
          label="We're checking your details"
          onClose={() => leaveVerify("/dashboard")}
          width="max-w-[520px]"
        >
          <div className="flex flex-col items-center gap-5">
            <span className="flex items-center justify-center rounded-full bg-[#FEF6E8] p-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/icons/timer-bold.svg" alt="" width={32} height={32} />
            </span>

            <div className="w-full text-center">
              <h2 className="text-[24px] font-semibold leading-9 tracking-[-0.48px] text-black">
                We&apos;re checking your details
              </h2>
              <p className="mt-1.5 text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
                Most checks finish within a few minutes, and some take up to 24 hours. You don&apos;t
                need to stay on this page.
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F9F9F9] px-2.5 py-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/icons/refresh.svg" alt="" width={14} height={14} />
              <span className="text-[12px] font-medium tracking-[-0.24px] text-[#505050]">
                Updates automatically when there&apos;s a decision
              </span>
            </div>

            <div className="w-full rounded-xl border border-[#E7E7E7] p-4">
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/icons/progress-done.svg"
                  alt=""
                  width={14}
                  height={42}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1 pb-1.5">
                  <p className="text-[14px] font-medium tracking-[-0.28px] text-black">
                    ID number submitted
                  </p>
                  <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                    {reviewProgress.idLine}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/icons/progress-done.svg"
                  alt=""
                  width={14}
                  height={42}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1 pb-1.5">
                  <p className="text-[14px] font-medium tracking-[-0.28px] text-black">
                    Selfie liveness check
                  </p>
                  <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                    {reviewProgress.selfieLine}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/icons/progress-pending.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="mt-0.5 shrink-0"
                />
                <div className="min-w-0 flex-1 pb-1.5">
                  <p className="text-[14px] font-medium tracking-[-0.28px] text-black">
                    Decision from Dojah
                  </p>
                  <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                    In progress
                  </p>
                </div>
              </div>
            </div>

            <div className="flex w-full items-start gap-2.5 rounded-[10px] bg-[#EAECF0] px-3.5 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/icons/shield-tick.svg"
                alt=""
                width={18}
                height={18}
                className="mt-0.5 shrink-0"
              />
              <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#1E304C]">
                Your {portfolio.name} selection ({formatMoney(principal, wallet)} for {tenure}{" "}
                {tenure === 1 ? "year" : "years"}) is saved. We&apos;ll take you straight back to it
                once you&apos;re approved.
              </p>
            </div>

            <div className="grid w-full grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => leaveVerify("/dashboard")}
                className="rounded-lg border-[1.5px] border-[#E7E7E7] bg-white px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-black transition-colors hover:bg-[#F9F9F9]"
              >
                Back to dashboard
              </button>
              <button
                type="button"
                onClick={() => leaveVerify("/investments")}
                className="rounded-lg bg-[#2A446B] px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-white transition-colors hover:bg-[#1F3454]"
              >
                Explore while you wait
              </button>
            </div>
          </div>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "delayed" ? (
        <Modal
          label="This is taking longer than usual"
          onClose={() => leaveVerify("/dashboard")}
          width="max-w-[520px]"
        >
          <div className="flex flex-col items-center gap-5">
            <span className="flex items-center justify-center rounded-full bg-[#F9F9F9] p-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/icons/watch.svg" alt="" width={32} height={32} />
            </span>

            <div className="w-full text-center">
              <h2 className="text-[24px] font-semibold leading-9 tracking-[-0.48px] text-black">
                This is taking longer than usual
              </h2>
              <p className="mt-1.5 text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
                Our verification partner is responding slowly right now. Your details are safe, and
                we&apos;ve let our team know.
              </p>
            </div>

            <div className="w-full rounded-xl border border-[#E7E7E7] p-4">
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/icons/progress-done.svg"
                  alt=""
                  width={14}
                  height={42}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1 pb-1.5">
                  <p className="text-[14px] font-medium tracking-[-0.28px] text-black">
                    Details submitted
                  </p>
                  <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                    {delayedProgress.submittedLabel}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/icons/progress-waiting.svg"
                  alt=""
                  width={14}
                  height={42}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1 pb-1.5">
                  <p className="text-[14px] font-medium tracking-[-0.28px] text-black">
                    Waiting for a decision
                  </p>
                  <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                    {delayedProgress.waitingLine}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/icons/progress-upcoming.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="mt-0.5 shrink-0"
                />
                <div className="min-w-0 flex-1 pb-1.5">
                  <p className="text-[14px] font-medium tracking-[-0.28px] text-black">
                    We&apos;ll email you
                  </p>
                  <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                    As soon as there&apos;s a result
                  </p>
                </div>
              </div>
            </div>

            <div className="flex w-full items-start gap-2.5 rounded-[10px] bg-[#FEF6E8] px-3.5 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/icons/warning-2.svg"
                alt=""
                width={18}
                height={18}
                className="mt-0.5 shrink-0"
              />
              <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#AD7311]">
                You don&apos;t need to submit again. Doing so won&apos;t speed things up and could
                use one of your attempts.
              </p>
            </div>

            <div className="grid w-full grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => leaveVerify("/support")}
                className="rounded-lg border-[1.5px] border-[#E7E7E7] bg-white px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-black transition-colors hover:bg-[#F9F9F9]"
              >
                Contact support
              </button>
              <button
                type="button"
                onClick={() => leaveVerify("/dashboard")}
                className="rounded-lg bg-[#2A446B] px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-white transition-colors hover:bg-[#1F3454]"
              >
                Back to dashboard
              </button>
            </div>
          </div>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "failed" ? (
        <Modal
          label="We couldn't verify your identity"
          onClose={() => leaveVerify("/support")}
          width="max-w-[520px]"
        >
          <div className="flex flex-col items-center gap-5">
            <span className="flex items-center justify-center rounded-full bg-[#FBE9E9] p-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/icons/danger-lg.svg" alt="" width={32} height={32} />
            </span>

            <div className="w-full text-center">
              <h2 className="text-[24px] font-semibold leading-9 tracking-[-0.48px] text-black">
                We couldn&apos;t verify your identity
              </h2>
              <p className="mt-1.5 text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
                Nothing is wrong with your account. We just need you to try the selfie step again.
              </p>
            </div>

            <div className="flex w-full gap-2.5 rounded-[10px] bg-[#FBE9E9] px-4 py-4">
              <span className="mt-0.5 shrink-0">
                <DangerIcon />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-medium tracking-[-0.24px] text-[#C1231D]">
                  Reason from our verification partner
                </p>
                <p className="mt-1.5 text-[14px] font-semibold leading-5 tracking-[-0.28px] text-black">
                  Your selfie was too dark for the liveness check to confirm it was you.
                </p>
              </div>
            </div>

            <div className="w-full">
              <p className="text-[14px] font-medium tracking-[-0.28px] text-black">
                Tips for your next try
              </p>
              <ul className="mt-3 space-y-2.5">
                {VERIFY_FAIL_TIPS.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/icons/tick-circle.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="mt-0.5 shrink-0"
                    />
                    <span className="text-[14px] leading-5 tracking-[-0.28px] text-[#505050]">
                      {tip}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex w-full items-center justify-between gap-3 text-[14px] tracking-[-0.28px]">
              <span className="text-[#6C6C6C]">Attempts remaining</span>
              <span className="font-semibold text-black">
                {verifyAttemptsLeft} of {VERIFY_ATTEMPTS_PER_MONTH} this month
              </span>
            </div>

            <div className="grid w-full grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => leaveVerify("/support")}
                className="rounded-lg border-[1.5px] border-[#E7E7E7] bg-white px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-black transition-colors hover:bg-[#F9F9F9]"
              >
                Contact support
              </button>
              <button
                type="button"
                onClick={retryVerification}
                className="rounded-lg bg-[#2A446B] px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-white transition-colors hover:bg-[#1F3454]"
              >
                Try again
              </button>
            </div>
          </div>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "limit" ? (
        <Modal
          label="You've used all verification attempts"
          onClose={() => leaveVerify("/dashboard")}
          width="max-w-[520px]"
        >
          <div className="flex flex-col items-center gap-5">
            <span className="flex items-center justify-center rounded-full bg-[#F9F9F9] p-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/icons/lock.svg" alt="" width={32} height={32} />
            </span>

            <div className="w-full text-center">
              <h2 className="text-[24px] font-semibold leading-9 tracking-[-0.48px] text-black">
                You&apos;ve used all verification attempts
              </h2>
              <p className="mt-1.5 text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
                For your security, you can try up to 3 times in 30 days. Our team can review your
                case or unlock another attempt.
              </p>
            </div>

            <div className="w-full space-y-3 rounded-[10px] bg-[#F9F9F9] px-4 py-4 text-[14px] leading-5 tracking-[-0.28px]">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#6C6C6C]">Last attempt</span>
                <span className="text-right font-medium text-black">{limitDetails.lastAttempt}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#6C6C6C]">Next automatic attempt</span>
                <span className="text-right font-medium text-black">{limitDetails.nextAttempt}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#6C6C6C]">Case reference</span>
                <span className="text-right font-medium text-black">{limitDetails.caseRef}</span>
              </div>
            </div>

            <div className="flex w-full items-start gap-2.5 rounded-[10px] bg-[#EAECF0] px-3.5 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/icons/info-circle.svg"
                alt=""
                width={18}
                height={18}
                className="mt-0.5 shrink-0"
              />
              <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#1E304C]">
                Until you&apos;re verified you can still fund your wallet and buy courses or
                mentorship. Investing and withdrawals unlock after approval.
              </p>
            </div>

            <div className="grid w-full grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => leaveVerify("/dashboard")}
                className="rounded-lg border-[1.5px] border-[#E7E7E7] bg-white px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-black transition-colors hover:bg-[#F9F9F9]"
              >
                Back to dashboard
              </button>
              <button
                type="button"
                onClick={() => leaveVerify("/support")}
                className="rounded-lg bg-[#2A446B] px-6 py-3 text-[16px] font-medium tracking-[-0.32px] text-white transition-colors hover:bg-[#1F3454]"
              >
                Contact support
              </button>
            </div>
          </div>
        </Modal>
      ) : null}

      {verifyOpen && verifyPhase === "verified" ? (
        <Modal label="You're verified" onClose={closeVerify} width="max-w-[540px]">
          <div className="flex flex-col gap-[18px]">
            <div className="flex flex-col items-center text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/verified-check.png"
                alt=""
                width={48}
                height={58}
                className="h-14 w-auto"
              />
              <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">
                You&apos;re verified
              </h2>
              <p className="mt-2 max-w-[340px] text-[13px] leading-relaxed text-[#667085]">
                Thanks, John. You can now invest and withdraw. You won&apos;t need to verify again.
              </p>
            </div>

            <dl className="space-y-3 rounded-xl bg-[#F6F7F9] p-4 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Verified name</dt>
                <dd className="font-medium text-[#1B2430]">John Doe</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Method</dt>
                <dd className="font-medium text-[#1B2430]">{idType} + selfie liveness</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8B93A1]">Decision</dt>
                <dd className="font-medium text-[#1B2430]">{verifiedDecisionLabel}</dd>
              </div>
            </dl>

            <div className="rounded-xl border border-[#E7E7E7] bg-white px-4 py-3.5 text-left">
              <p className="text-[12px] font-medium text-[#8B93A1]">Pick up where you left off</p>
              <p className="mt-1.5 text-[14px] font-semibold text-[#1B2430]">
                {portfolio.name} · {formatMoney(principal, wallet)} · {tenure}{" "}
                {tenure === 1 ? "year" : "years"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className={btnSecondary}
              >
                Go to dashboard
              </button>
              <button type="button" onClick={openSuccess} className={btnPrimary}>
                Continue to review
              </button>
            </div>
          </div>
        </Modal>
      ) : null}

      {successOpen ? (
        <Modal label="Your investment is active" onClose={closeSuccess} width="max-w-[440px]">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF3] text-[#027A48]">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
                <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="m9 14.2 3.2 3.2 6.8-7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <h2 className="mt-4 text-[20px] font-semibold tracking-tight text-[#1B2430]">
              Your investment is active
            </h2>
            <p className="mt-2 max-w-[340px] text-[13px] leading-relaxed text-[#667085]">
              {formatMoney(principal, wallet)} is now invested in {portfolio.name}. You&apos;ll see
              your growth update every day.
            </p>
          </div>

          <dl className="mt-5 space-y-3 rounded-xl bg-[#F6F7F9] p-4 text-[13px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[#8B93A1]">Reference</dt>
              <dd className="font-medium text-[#1B2430]">{investmentRef}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[#8B93A1]">Principal</dt>
              <dd className="font-medium text-[#1B2430]">{formatMoney(principal, wallet)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[#8B93A1]">Maturity date</dt>
              <dd className="font-medium text-[#1B2430]">{maturityLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[#8B93A1]">Projected value at maturity</dt>
              <dd className="font-semibold text-[#1B2430]">{formatMoney(projected, wallet)}</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F0F4F8] px-3.5 py-3 text-[12px] leading-relaxed text-[#344054]">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[#2A446B]">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path
                  d="M8 2.2a3.4 3.4 0 0 0-3.4 3.4v1.7c0 .6-.2 1.2-.6 1.7L3.2 10.2h9.6l-.8-1.2c-.4-.5-.6-1.1-.6-1.7V5.6A3.4 3.4 0 0 0 8 2.2Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M6.6 11.4a1.4 1.4 0 0 0 2.8 0"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <p>We&apos;ll remind you 30 days, 7 days and 1 day before your maturity date.</p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" className={`${btnSecondary} inline-flex items-center justify-center gap-2`}>
              <Icon name="download" size={16} />
              Download receipt
            </button>
            <button
              type="button"
              onClick={() => {
                setSuccessOpen(false);
                router.push(investmentRef ? `/investments/${investmentRef}` : "/investments");
              }}
              className={btnPrimary}
            >
              View investment
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
