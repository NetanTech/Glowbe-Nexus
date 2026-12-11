"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney, type Currency } from "../../wallet/components/wallet-utils";
import CancelNoticeModal from "../components/CancelNoticeModal";
import EarlyExitNoticeModal from "../components/EarlyExitNoticeModal";
import PortfolioValueChart from "../components/PortfolioValueChart";
import { fetchInvestment } from "@/src/lib/investments-api";
import {
  apiInvestmentToPlacement,
  getDailyGrowth,
  getPlacement,
  getReminders,
  pendingToPlacement,
  readPendingInvestment,
  type Placement,
} from "../investments-data";

function formatVal(usd: number, currency: Currency) {
  return formatMoney(currency === "USD" ? usd : usd * 1580, currency);
}

function buildSeries(placement: Placement, noticeGiven: boolean) {
  const years = Math.max(Number.parseInt(placement.term, 10) || 3, 1);
  const labels = Array.from({ length: years + 1 }, (_, i) => {
    const d = new Date(placement.startIso);
    d.setFullYear(d.getFullYear() + i);
    return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  });

  const progressT = (placement.progress / 100) * years;
  const actual = [
    { t: 0, v: placement.principalUsd },
    { t: progressT * 0.35, v: placement.principalUsd + placement.growthUsd * 0.25 },
    { t: progressT * 0.7, v: placement.principalUsd + placement.growthUsd * 0.6 },
    { t: progressT, v: placement.currentUsd },
  ];

  const projected = noticeGiven
    ? [
        { t: progressT, v: placement.currentUsd },
        { t: progressT + 0.15, v: placement.principalUsd },
        { t: years, v: placement.principalUsd },
      ]
    : [
        { t: progressT, v: placement.currentUsd },
        {
          t: years * 0.72,
          v: placement.currentUsd + (placement.projectedMaturityUsd - placement.currentUsd) * 0.55,
        },
        { t: years, v: placement.projectedMaturityUsd },
      ];

  const peak = noticeGiven
    ? Math.max(placement.currentUsd, placement.principalUsd)
    : Math.max(placement.projectedMaturityUsd, placement.currentUsd);
  const yMax = Math.ceil((peak * 1.15) / 5000) * 5000;

  return { labels, actual, projected, yMax };
}

/** Iconsax Linear: document-download */
function DocumentDownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 11v6l2-2M9 17l-2-2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 10v5c0 5-2 7-7 7H9c-5 0-7-2-7-7V9c0-5 2-7 7-7h5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 10h-4c-3 0-4-1-4-4V2l8 8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: logout (exit to the right) */
function EarlyExitIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15.1 7.56c-.31-3.6-2.16-5.07-6.21-5.07h-.13C4.29 2.49 2.5 4.28 2.5 8.75v6.52c0 4.47 1.79 6.26 6.26 6.26h.13c4.02 0 5.87-1.45 6.2-4.99"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 12h11.38M18.15 8.65 21.5 12l-3.35 3.35"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: calendar-tick */
function CalendarTickIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 2v3M16 2v3M3.5 9.09h17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 19c0 .75-.21 1.46-.58 2.06A3.97 3.97 0 0 1 18 23c-1.01 0-1.93-.37-2.63-1-.31-.26-.58-.58-.79-.94A3.92 3.92 0 0 1 14 19c0-2.21 1.79-4 4-4 1.2 0 2.27.53 3 1.36A4 4 0 0 1 22 19Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m16.44 19 .99.99 2.13-1.97"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 8.5v7.86c-.73-.83-1.8-1.36-3-1.36-2.21 0-4 1.79-4 4 0 .75.21 1.46.58 2.06.21.36.48.68.79.94H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.995 13.7h.01M8.294 13.7h.01M8.294 16.7h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HourglassIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M5.5 2.5h7M5.5 15.5h7M6.2 2.5c0 3.2 2.8 3.8 2.8 6.5S6.2 12.3 6.2 15.5M11.8 2.5c0 3.2-2.8 3.8-2.8 6.5s2.8 3.3 2.8 6.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function InvestmentDetail({ id }: { id: string }) {
  const [placement, setPlacement] = useState<Placement | null>(() => getPlacement(id));
  const [ready, setReady] = useState(() => Boolean(getPlacement(id)));
  const [noticeGiven, setNoticeGiven] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showCancelNoticeModal, setShowCancelNoticeModal] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const apiRow = await fetchInvestment(id);
        if (!active) return;
        if (apiRow) {
          const mapped = apiInvestmentToPlacement(apiRow);
          setPlacement(mapped);
          setNoticeGiven(mapped.status === "Notice given");
          setReady(true);
          return;
        }
      } catch {
        // fall through to local demo / pending
      }
      if (!active) return;
      const existing = getPlacement(id);
      if (existing) {
        setPlacement(existing);
        setNoticeGiven(existing.status === "Notice given");
        setReady(true);
        return;
      }
      const pending = readPendingInvestment(id);
      setPlacement(pending ? pendingToPlacement(pending) : null);
      setNoticeGiven(false);
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (!ready) {
    return <div className="pb-10 text-[13px] text-[#8B93A1]">Loading investment...</div>;
  }

  if (!placement) {
    return (
      <div className="pb-10">
        <h1 className="text-[22px] font-semibold text-[#1B2430]">Investment not found</h1>
        <p className="mt-2 text-[13px] text-[#8B93A1]">
          We couldn&apos;t find that placement. It may have expired from this session.
        </p>
        <Link
          href="/investments"
          className="mt-4 inline-flex text-[13px] font-medium text-[#23406A] hover:underline"
        >
          Back to investments
        </Link>
      </div>
    );
  }

  const currency = placement.currency;
  const series = buildSeries(placement, noticeGiven);
  const daily = getDailyGrowth(placement.id, noticeGiven);
  const reminders = getReminders(placement.id);
  const growthPct = placement.principalUsd
    ? ((placement.growthUsd / placement.principalUsd) * 100).toFixed(2)
    : "0.00";
  const noticeDate = placement.noticeDate ?? "24 Nov 2026";
  const releaseDate = placement.releaseDate ?? "22 Feb 2027";
  const noticeDaysLeft = placement.noticeDaysLeft ?? 90;
  const noticeProgress = placement.noticeProgress ?? 8;
  const historyDays = placement.historyDays ?? daily.length;
  const todayLabel = daily[0]?.date ?? "24 Nov 2026";
  const canGiveNotice = !noticeGiven && placement.status !== "Matured";
  const statusLabel = noticeGiven ? "Notice given" : placement.status === "Matured" ? "Matured" : "Active";

  return (
    <div className="flex flex-col gap-4 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[12px] text-[#8B93A1]">
            <Link href="/investments" className="hover:text-[#1B2430]">
              Investments
            </Link>
            <span className="mx-1.5 text-[#D0D5DD]">/</span>
            <span className="text-[#667085]">{placement.id}</span>
          </p>
          <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
            {placement.name}
          </h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            {placement.id} · Started {placement.startDate} · {placement.currency}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            <DocumentDownloadIcon />
            Download statement
          </button>
          {canGiveNotice ? (
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
            >
              <EarlyExitIcon />
              Give early-exit notice
            </button>
          ) : null}
        </div>
      </div>

      {showExitModal ? (
        <EarlyExitNoticeModal
          placement={placement}
          onClose={() => setShowExitModal(false)}
          onSubmit={() => {
            setShowExitModal(false);
            setNoticeGiven(true);
          }}
        />
      ) : null}

      {showCancelNoticeModal ? (
        <CancelNoticeModal
          placement={placement}
          onClose={() => setShowCancelNoticeModal(false)}
          onConfirm={() => {
            setShowCancelNoticeModal(false);
            setNoticeGiven(false);
          }}
        />
      ) : null}

      {noticeGiven ? (
        <div className="flex flex-col gap-4 rounded-xl border border-[#F9DBAF] bg-[#FFFAF5] p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEF0C7] text-[#B54708]">
              <HourglassIcon />
            </span>
            <div>
              <p className="text-[14px] font-semibold text-[#93370D]">
                Early-exit notice given on {noticeDate}
              </p>
              <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-[#B54708]">
                Growth stopped on the notice date. Your principal of{" "}
                {formatVal(placement.principalUsd, currency)} will be released to your available
                balance on Monday, {releaseDate}. Cancel any time before then to restore all growth
                as if the notice never happened.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowCancelNoticeModal(true)}
            className="shrink-0 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            Cancel notice
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)]">
        <section className="rounded-xl border border-[#E7E7E7] bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[12px] text-[#8B93A1]">
                {noticeGiven ? "Current value (when notice was given)" : "Current value"}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <p className="text-[32px] font-semibold tracking-tight text-[#1B2430]">
                  {formatVal(placement.currentUsd, currency)}
                </p>
                <span className="inline-flex items-center rounded-full bg-[#E7F6EC] px-2.5 py-1 text-[12px] font-medium text-[#12B76A]">
                  +{formatVal(placement.growthUsd, currency)} · +{growthPct}%
                </span>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                noticeGiven
                  ? "bg-[#FEF0C7] text-[#B54708]"
                  : statusLabel === "Active"
                    ? "bg-[#E7F6EC] text-[#12B76A]"
                    : "bg-[#F2F4F7] text-[#667085]"
              }`}
            >
              {noticeGiven ? "Notice given" : statusLabel}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-stretch">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-[#8B93A1]">Principal</p>
              <p className="mt-1 text-[15px] font-semibold text-[#1B2430]">
                {formatVal(placement.principalUsd, currency)}
              </p>
            </div>
            <div
              aria-hidden
              className="hidden self-center border-l border-[#E7E7E7] sm:block sm:h-14"
            />
            {noticeGiven ? (
              <>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[#8B93A1]">Growth to be forfeited</p>
                  <p className="mt-1 text-[15px] font-semibold text-[#D92D20]">
                    {formatVal(placement.growthUsd, currency)}
                  </p>
                </div>
                <div
                  aria-hidden
                  className="hidden self-center border-l border-[#E7E7E7] sm:block sm:h-14"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[#8B93A1]">You&apos;ll receive</p>
                  <p className="mt-1 text-[15px] font-semibold text-[#1B2430]">
                    {formatVal(placement.principalUsd, currency)}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[#8B93A1]">Earned today</p>
                  <p className="mt-1 text-[15px] font-semibold text-[#12B76A]">
                    +{formatVal(placement.earnedTodayUsd, currency)}
                  </p>
                </div>
                <div
                  aria-hidden
                  className="hidden self-center border-l border-[#E7E7E7] sm:block sm:h-14"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[#8B93A1]">Projected at maturity</p>
                  <p className="mt-1 text-[15px] font-semibold text-[#1B2430]">
                    {formatVal(placement.projectedMaturityUsd, currency)}
                  </p>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[#E7E7E7] bg-white p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#1B2838]">
              <CalendarTickIcon />
            </span>
            <p className="text-[13px] text-[#667085]">
              {noticeGiven ? "Release countdown" : "Time to maturity"}
            </p>
          </div>
          <p className="mt-4 text-[28px] font-semibold tracking-tight text-[#1B2430]">
            {noticeGiven
              ? `${noticeDaysLeft} days left`
              : placement.daysLeft > 0
                ? `${placement.daysLeft} days left`
                : "Matured"}
          </p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EEF1F4]">
            <div
              className={`h-full rounded-full ${noticeGiven ? "bg-[#F79009]" : "bg-[#2F6FED]"}`}
              style={{
                width: `${Math.min(
                  Math.max(noticeGiven ? noticeProgress : placement.progress, 2),
                  100,
                )}%`,
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-[12px] text-[#8B93A1]">
            {noticeGiven ? (
              <>
                <span>Notice {noticeDate}</span>
                <span>Release {releaseDate}</span>
              </>
            ) : (
              <>
                <span>Started {placement.startDate}</span>
                <span>Matures {placement.maturity}</span>
              </>
            )}
          </div>
        </section>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)]">
        <PortfolioValueChart
          title="Growth over full tenure"
          showHeaderValue={false}
          showRange={false}
          paused={noticeGiven}
          labels={series.labels}
          actual={series.actual}
          projected={series.projected}
          yMax={series.yMax}
          todayCaption={noticeGiven ? `Growth paused · ${noticeDate}` : `Today · ${todayLabel}`}
          todayValue={formatVal(placement.currentUsd, currency)}
          maturityCaption={noticeGiven ? "Principal released" : "At maturity"}
          maturityValue={formatVal(
            noticeGiven ? placement.principalUsd : placement.projectedMaturityUsd,
            currency,
          )}
          legendProjected="Projected"
          footnote={
            noticeGiven
              ? "Growth is paused during the notice period. Cancelling the notice restores it in full."
              : `Illustrative projection at the ${placement.contractRate}% p.a. contract rate. Not guaranteed.`
          }
        />

        <section className="rounded-xl border border-[#E7E7E7] bg-white p-5">
          <h2 className="text-[14px] font-semibold text-[#1B2430]">Investment details</h2>
          <dl className="mt-4 space-y-3.5 text-[13px]">
            {[
              ["Portfolio", placement.name],
              ["Target range", placement.targetRange],
              ["Contract rate", `${placement.contractRate}% p.a.`],
              ["Compounding", placement.compounding],
              ["Tenure", placement.term.replace("yrs", "years").replace("yr", "year")],
              ["Currency", placement.currency],
              ["Start date", placement.startDate],
              ["Maturity date", placement.maturity],
              ["Early-exit notice", placement.noticePeriod],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-3">
                <dt className="text-[#8B93A1]">{label}</dt>
                <dd className="max-w-[58%] text-right font-medium text-[#1B2430]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.8fr)]">
        <section className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[14px] font-semibold text-[#1B2430]">Daily growth history</h2>
            <button type="button" className="text-[12px] font-medium text-[#2F6FED] hover:underline">
              View all {historyDays} days
            </button>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[13px]">
                <thead className="bg-[#FAFBFD] text-[12px] font-medium text-[#667085]">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-4 py-3">Rate applied</th>
                    <th className="px-4 py-3">Earned</th>
                    <th className="px-4 py-3">Total growth</th>
                    <th className="px-5 py-3">Portfolio value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F4F7]">
                  {daily.map((row) => (
                    <tr key={row.date} className="hover:bg-[#FAFBFD]">
                      <td className="px-5 py-3.5 font-medium text-[#1B2430]">{row.date}</td>
                      <td
                        className={`px-4 py-3.5 ${
                          row.noticeGiven ? "font-medium text-[#B54708]" : "text-[#667085]"
                        }`}
                      >
                        {row.rate}
                      </td>
                      <td
                        className={`px-4 py-3.5 font-medium ${
                          row.earnedUsd == null ? "text-[#98A2B3]" : "text-[#12B76A]"
                        }`}
                      >
                        {row.earnedUsd == null ? "—" : `+${formatVal(row.earnedUsd, currency)}`}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#1B2430]">
                        {formatVal(row.totalGrowthUsd, currency)}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-[#1B2430]">
                        {formatVal(row.valueUsd, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E7E7E7] bg-white p-5">
          <h2 className="text-[14px] font-semibold text-[#1B2430]">
            {noticeGiven ? "What happens next" : "Maturity reminders"}
          </h2>
          {noticeGiven ? (
            <>
              <ol className="mt-5 space-y-4">
                {[
                  { date: noticeDate, label: "Notice submitted · growth paused", done: true },
                  {
                    date: `Before ${releaseDate}`,
                    label: "Cancel any time to restore full growth",
                    done: false,
                  },
                  {
                    date: releaseDate,
                    label: `${formatVal(placement.principalUsd, currency)} released to available balance`,
                    done: false,
                  },
                ].map((item) => (
                  <li key={`${item.date}-${item.label}`} className="flex gap-3">
                    <span
                      className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        item.done
                          ? "bg-[#F79009]"
                          : "border-2 border-[#D0D5DD] bg-white"
                      }`}
                    />
                    <div>
                      <p className="text-[13px] font-medium text-[#1B2430]">{item.date}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-[#8B93A1]">
                        {item.label}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#E7EAF0] bg-[#FAFBFD] px-3 py-2.5 text-[11px] leading-relaxed text-[#667085]">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  className="mt-0.5 shrink-0"
                  aria-hidden
                >
                  <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.1" />
                  <path
                    d="M6 5.4V8M6 3.9v.2"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </svg>
                Only the principal is returned if you exit during the notice period. Growth is not
                paid before maturity.
              </div>
            </>
          ) : (
            <>
              <ol className="mt-5 space-y-4">
                {reminders.map((item) => (
                  <li key={`${item.date}-${item.label}`} className="flex gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                        <rect
                          x="2"
                          y="2.5"
                          width="10"
                          height="9.5"
                          rx="1.5"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M2 5.5h10M4.5 1.5v2M9.5 1.5v2"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-[#1B2430]">{item.date}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-[#8B93A1]">
                        {item.label}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#E7EAF0] bg-[#FAFBFD] px-3 py-2.5 text-[11px] leading-relaxed text-[#667085]">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  className="mt-0.5 shrink-0"
                  aria-hidden
                >
                  <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.1" />
                  <path
                    d="M6 5.4V8M6 3.9v.2"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                </svg>
                Growth is paid only at maturity. No interest is payable before then.
              </div>
            </>
          )}
        </section>
      </div>

      <div className="flex items-start gap-2.5">
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          className="mt-0.5 shrink-0 text-[#505050]"
          aria-hidden
        >
          <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M7 6.2V9.5M7 4.5v.2"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
        <div>
          <p className="font-dm text-[12px] font-semibold leading-[20px] tracking-[-0.02em] text-[#1B2430]">
            Risk disclosure
          </p>
          <p className="mt-1 font-dm text-[12px] font-normal leading-[20px] tracking-[-0.02em] text-[#505050]">
            Trading forex involves significant risk. Past performance is not a guarantee of future
            results. Figures are illustrative projections using the midpoint of each portfolio&apos;s
            target annual growth objective, shown to demonstrate the potential effect of long-term
            compounding.
          </p>
        </div>
      </div>
    </div>
  );
}
