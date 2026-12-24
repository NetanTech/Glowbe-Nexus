"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchAcademyCourses, type AcademyCourse } from "@/src/lib/academy-api";
import { convertAmount } from "@/src/lib/display-currency";
import { useDisplayCurrency } from "@/src/lib/use-display-currency";
import CourseCheckoutModal from "./CourseCheckoutModal";

function formatMoney(amount: number, currency: "NGN" | "USD") {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

const FALLBACK: AcademyCourse[] = [
  {
    id: "foundation",
    title: "Foundation",
    level: "Beginner",
    description:
      "Build a solid starting point in financial markets, from forex fundamentals and trading terminology to chart analysis, risk management, and trading psychology.",
    badge: "Course 01",
    imageUrl: "/assets/course-foundation.webp",
    price: 79,
    currency: "USD",
    accessType: "days",
    accessDays: 180,
    linkLabel: "Google Drive folder",
    linkHost: "Google Drive",
    plan: "180-day access",
    href: "/academy#foundation",
  },
  {
    id: "market-mastery",
    title: "Market Mastery",
    level: "Intermediate",
    description:
      "Build on your existing knowledge with deeper market-structure concepts, multi-timeframe analysis, trade setups, backtesting, and risk management.",
    badge: "Course 02",
    imageUrl: "/assets/course-mastery.webp",
    price: 149,
    currency: "USD",
    accessType: "days",
    accessDays: 180,
    linkLabel: "Google Drive folder",
    linkHost: "Google Drive",
    plan: "180-day access",
    href: "/market-mastery",
  },
  {
    id: "advanced-strategy",
    title: "Advanced Strategy",
    level: "Expert",
    description:
      "Explore advanced market analysis, strategy development, trade management, portfolio-level risk, drawdown management, and performance analytics.",
    badge: "Course 03",
    imageUrl: "/assets/course-advanced.webp",
    price: 300000,
    currency: "NGN",
    accessType: "lifetime",
    accessDays: null,
    linkLabel: "YouTube playlist",
    linkHost: "YouTube",
    plan: "Lifetime access",
    href: "/academy#advanced-strategy",
  },
];

export default function OurCourses() {
  const [courses, setCourses] = useState<AcademyCourse[]>(FALLBACK);
  const [checkout, setCheckout] = useState<AcademyCourse | null>(null);
  const [renewal, setRenewal] = useState(false);
  const { currency } = useDisplayCurrency();

  useEffect(() => {
    let cancelled = false;
    fetchAcademyCourses()
      .then((data) => {
        if (!cancelled && data.courses.length) setCourses(data.courses);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const renewId = params.get("renew");
    if (!renewId) return;
    const match = courses.find((c) => c.id === renewId);
    if (match) {
      setRenewal(true);
      setCheckout(match);
    }
  }, [courses]);

  return (
    <section
      id="courses"
      className="relative z-10 rounded-b-[32px] bg-white px-4 py-14 sm:rounded-b-[40px] sm:px-6 sm:py-16 md:rounded-b-[48px] md:px-8 md:py-20 lg:rounded-b-[56px] lg:px-10 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mx-auto max-w-[640px] text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted sm:text-[12px]">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-muted align-middle" />
            Our courses
          </p>
          <h2 className="mt-4 text-balance text-[clamp(1.65rem,4vw,2.5rem)] font-bold leading-[1.15] tracking-tight text-foreground">
            Find your next step in financial market education.
          </h2>
          <p className="mx-auto mt-4 max-w-[540px] text-[14px] leading-relaxed text-muted sm:text-[15px]">
            Whether you&apos;re starting from the basics or refining your approach, explore a course that aligns with
            your current knowledge and learning goals.
          </p>
        </div>

        <div className="mt-10 grid gap-5 p-4 sm:mt-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {courses.map((course) => (
            <article
              id={course.id}
              key={course.id}
              className="flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-white p-4 sm:rounded-[20px]"
            >
              <div className="relative aspect-[16/10]">
                <Image
                  src={course.imageUrl || "/assets/course-foundation.webp"}
                  alt={course.title}
                  fill
                  quality={70}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-contain"
                />
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <span className="inline-flex w-fit rounded-full bg-[#ECE8F8] px-3 py-1 text-[11px] font-medium text-[#5B4B8A]">
                  {course.level}
                </span>
                <h3 className="mt-3 text-[18px] font-semibold tracking-tight text-foreground sm:text-[20px]">
                  {course.title}
                </h3>
                <p className="mb-2 mt-2 flex-1 text-[13px] leading-relaxed text-muted sm:text-[14px]">
                  {course.description}
                </p>
                <p className="my-4 border-t border-line pt-4 text-[14px] font-semibold text-foreground">
                  {formatMoney(
                    currency === "USD"
                      ? (course.priceUsd ?? (course.currency === "USD" ? course.price : convertAmount(course.price, "NGN", "USD")))
                      : (course.priceNgn ?? (course.currency === "NGN" ? course.price : convertAmount(course.price, "USD", "NGN"))),
                    currency,
                  )}
                  <span className="ml-2 text-[12px] font-medium text-muted">
                    ≈ {formatMoney(
                      currency === "USD"
                        ? (course.priceNgn ?? (course.currency === "NGN" ? course.price : convertAmount(course.price, "USD", "NGN")))
                        : (course.priceUsd ?? (course.currency === "USD" ? course.price : convertAmount(course.price, "NGN", "USD"))),
                      currency === "USD" ? "NGN" : "USD",
                    )} · {course.plan}
                  </span>
                </p>
                <div className="mt-auto grid gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRenewal(false);
                      setCheckout(course);
                    }}
                    className="btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold"
                  >
                    Buy with wallet
                  </button>
                  <Link
                    href={course.href}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-line px-4 py-3 text-sm font-semibold text-foreground"
                  >
                    Explore course
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {checkout ? (
        <CourseCheckoutModal
          course={checkout}
          isRenewal={renewal}
          onClose={() => {
            setCheckout(null);
            setRenewal(false);
          }}
        />
      ) : null}
    </section>
  );
}
