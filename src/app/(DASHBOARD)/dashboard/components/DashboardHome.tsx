"use client";

import { useEffect, useState } from "react";
import { fetchCurrentUser } from "@/src/lib/auth-api";
import StatCards from "./StatCards";
import GrowthChart from "./GrowthChart";
import ProfileChecklist from "./ProfileChecklist";

export default function DashboardHome() {
  const [name, setName] = useState("");

  useEffect(() => {
    fetchCurrentUser()
      .then((user) => {
        const first = user?.name?.trim().split(" ")[0];
        setName(first || "");
      })
      .catch(() => setName(""));
  }, []);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[#101828]">
          {name ? `Hey ${name},` : "Hey,"}
        </h1>
        <p className="mt-1.5 text-[14px] text-[#667085]">Welcome to Glowbe Nexus, Let&apos;s get investing.</p>
      </div>

      <StatCards />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.85fr)]">
        <GrowthChart />
        <ProfileChecklist />
      </div>
    </div>
  );
}
