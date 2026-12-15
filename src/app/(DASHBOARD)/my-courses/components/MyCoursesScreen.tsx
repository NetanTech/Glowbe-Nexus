"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMyCourses, type AcademyPurchase, type UnlockedCourse } from "@/src/lib/academy-api";

function statusLabel(status: string) {
  if (status === "waiting_for_access") return "Waiting for access";
  if (status === "ready") return "Ready";
  if (status === "expired") return "Expired";
  return status;
}

function statusClass(status: string) {
  if (status === "ready") return "bg-[#ECFDF3] text-[#027A48]";
  if (status === "waiting_for_access") return "bg-[#FFFAEB] text-[#B54708]";
  return "bg-[#F2F4F7] text-[#475467]";
}

function CourseRow({ course }: { course: UnlockedCourse }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[#E7EAF0] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-[14px] font-semibold text-[#1B2430]">{course.title}</p>
        <span
          className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusClass(
            course.status
          )}`}
        >
          {statusLabel(course.status)}
        </span>
      </div>
      {course.status === "ready" && course.playlistUrl ? (
        <a
          href={course.playlistUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center rounded-lg bg-[#23406A] px-3.5 py-2 text-[13px] font-medium text-white"
        >
          Open playlist
        </a>
      ) : course.status === "waiting_for_access" ? (
        <p className="text-[12px] text-[#667085]">Playlist link appears when access is granted</p>
      ) : (
        <Link
          href={`/academy?renew=${encodeURIComponent(course.id)}`}
          className="text-[13px] font-medium text-[#3B5BDB]"
        >
          Renew access
        </Link>
      )}
    </div>
  );
}

export default function MyCoursesScreen() {
  const [items, setItems] = useState<AcademyPurchase[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchMyCourses()
      .then((rows) => {
        if (!cancelled) setItems(rows);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load courses");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">
        My courses
      </h1>
      <p className="mt-1 text-[14px] text-[#667085]">
        Access status for your Academy purchases. Watch on YouTube while signed in with the Google
        email you gave at checkout.
      </p>

      {loading ? <p className="mt-8 text-sm text-[#667085]">Loading…</p> : null}
      {error ? <p className="mt-8 text-sm text-red-600">{error}</p> : null}

      {!loading && !error && items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#E7EAF0] px-6 py-10 text-center">
          <p className="text-[14px] text-[#667085]">You have not bought a course yet.</p>
          <Link
            href="/academy"
            className="mt-4 inline-flex rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white"
          >
            Browse Academy
          </Link>
        </div>
      ) : null}

      <div className="mt-8 space-y-6">
        {items.map((purchase) => (
          <article
            key={purchase.purchaseId}
            className="rounded-2xl border border-[#E7EAF0] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#8B93A1]">
                  {purchase.badge || "Course"}
                </p>
                <h2 className="mt-1 text-[17px] font-semibold text-[#1B2430]">{purchase.title}</h2>
                <p className="mt-1 text-[12px] text-[#667085]">
                  Google: {purchase.googleEmail || "—"}
                  {purchase.accessEndsAt
                    ? ` · Access until ${new Date(purchase.accessEndsAt).toLocaleDateString()}`
                    : " · Lifetime"}
                  {purchase.isRenewal ? " · Renewal" : ""}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusClass(
                  purchase.buyerStatus || "waiting_for_access"
                )}`}
              >
                {statusLabel(purchase.buyerStatus || "waiting_for_access")}
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {(purchase.unlockedCourses || []).map((c) => (
                <CourseRow key={`${purchase.purchaseId}-${c.id}`} course={c} />
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
