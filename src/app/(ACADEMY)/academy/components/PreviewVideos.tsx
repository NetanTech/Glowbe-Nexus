"use client";

import { useEffect, useState } from "react";
import { fetchAcademyPreviews, type AcademyPreview } from "@/src/lib/academy-api";

export default function PreviewVideos() {
  const [previews, setPreviews] = useState<AcademyPreview[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchAcademyPreviews()
      .then((rows) => {
        if (!cancelled) setPreviews(rows);
      })
      .catch(() => {
        if (!cancelled) setPreviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (previews.length === 0) return null;

  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-[28px] font-semibold tracking-tight text-[#1B2430] sm:text-[32px]">
          Free previews
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[15px] leading-relaxed text-[#667085]">
          Watch short public previews. Full lessons stay on private YouTube playlists after purchase.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {previews.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-2xl border border-[#E7EAF0] bg-[#0B1220]">
              <div className="aspect-video w-full">
                <iframe
                  title={p.title}
                  src={p.embedUrl}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <p className="px-4 py-3 text-[14px] font-medium text-white">{p.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
