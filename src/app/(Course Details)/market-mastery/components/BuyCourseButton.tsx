"use client";

import { useEffect, useState } from "react";
import { fetchAcademyCourse, type AcademyCourse } from "@/src/lib/academy-api";
import CourseCheckoutModal from "@/src/app/(ACADEMY)/academy/components/CourseCheckoutModal";

const FALLBACK: AcademyCourse = {
  id: "market-mastery",
  title: "Market Mastery",
  level: "Intermediate",
  description: "Intermediate financial markets course.",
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
};

export default function BuyCourseButton() {
  const [course, setCourse] = useState<AcademyCourse>(FALLBACK);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchAcademyCourse("market-mastery")
      .then((row) => {
        if (!cancelled) setCourse(row.course);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <p className="text-[22px] font-bold tracking-tight text-foreground">
        {new Intl.NumberFormat("en-US", { style: "currency", currency: course.currency }).format(course.price)}
      </p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-primary mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold"
      >
        Buy with wallet
        <span aria-hidden="true">→</span>
      </button>
      {open ? <CourseCheckoutModal course={course} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
