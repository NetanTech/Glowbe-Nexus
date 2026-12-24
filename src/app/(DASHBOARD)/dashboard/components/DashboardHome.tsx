"use client";

import { useEffect, useState } from "react";
import { fetchCurrentUser } from "@/src/lib/auth-api";
import { fetchMyPurchases } from "@/src/lib/academy-api";
import { convertAmount } from "@/src/lib/display-currency";
import { fetchInvestments } from "@/src/lib/investments-api";
import { useDisplayCurrency } from "@/src/lib/use-display-currency";
import { fetchWallets } from "@/src/lib/wallet-api";
import { formatMoney, other } from "../../wallet/components/wallet-utils";
import StatCards, { type StatCard } from "./StatCards";
import GrowthChart from "./GrowthChart";
import ProfileChecklist from "./ProfileChecklist";

function moneyPair(amount: number, currency: "NGN" | "USD") {
  const approxCurrency = other(currency);
  return {
    value: formatMoney(amount, currency),
    naira: formatMoney(convertAmount(amount, currency, approxCurrency), approxCurrency),
  };
}

export default function DashboardHome() {
  const { currency } = useDisplayCurrency();
  const [name, setName] = useState("");
  const [stats, setStats] = useState<StatCard[]>([
    { label: "Total Amount", value: formatMoney(0, "NGN"), naira: formatMoney(0, "USD"), change: "Across NGN and USD wallets", up: true, note: "Available, locked and pending", icon: "flags" },
    { label: "Total Investment", value: formatMoney(0, "NGN"), naira: formatMoney(0, "USD"), change: "0 placements", up: true, note: "Current value", icon: "flags" },
    { label: "Accrued Growth", value: formatMoney(0, "NGN"), naira: formatMoney(0, "USD"), change: "Investment interest", up: true, note: "Shown in your display currency", icon: "flags" },
    { label: "Total Purchases", value: "0", naira: "", change: "0", up: true, note: "Courses and mentorship", icon: "bag" },
  ]);
  const [growthLabel, setGrowthLabel] = useState(formatMoney(0, "NGN"));

  useEffect(() => {
    fetchCurrentUser()
      .then((user) => {
        const first = user?.name?.trim().split(" ")[0];
        setName(first || "");
      })
      .catch(() => setName(""));
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchWallets().catch(() => []),
      fetchInvestments().catch(() => []),
      fetchMyPurchases().catch(() => []),
    ]).then(([wallets, investments, purchases]) => {
      if (!active) return;

      const walletTotal = wallets.reduce((total, wallet) => {
        const native = wallet.available + wallet.locked + wallet.pending;
        return total + convertAmount(native, wallet.currency, currency);
      }, 0);
      const investmentTotal = investments.reduce(
        (total, row) => total + convertAmount(row.current, row.currency, currency),
        0,
      );
      const growthTotal = investments.reduce(
        (total, row) => total + convertAmount(row.growth, row.currency, currency),
        0,
      );

      const wallet = moneyPair(walletTotal, currency);
      const invested = moneyPair(investmentTotal, currency);
      const growth = moneyPair(growthTotal, currency);
      setGrowthLabel(growth.value);
      setStats([
        {
          label: "Total Amount",
          ...wallet,
          change: "Across NGN and USD wallets",
          up: true,
          note: "Available, locked and pending",
          icon: "flags",
        },
        {
          label: "Total Investment",
          ...invested,
          change: `${investments.length} placement${investments.length === 1 ? "" : "s"}`,
          up: true,
          note: "Current value",
          icon: "flags",
        },
        {
          label: "Accrued Growth",
          ...growth,
          change: "Investment interest",
          up: growthTotal >= 0,
          note: "Shown in your display currency",
          icon: "flags",
        },
        {
          label: "Total Purchases",
          value: String(purchases.length),
          naira: "",
          change: `${purchases.length}`,
          up: true,
          note: "Courses and mentorship",
          icon: "bag",
        },
      ]);
    });

    return () => {
      active = false;
    };
  }, [currency]);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-[#101828]">
          {name ? `Hey ${name},` : "Hey,"}
        </h1>
        <p className="mt-1.5 text-[14px] text-[#667085]">Welcome to Glowbe Nexus, Let&apos;s get investing.</p>
      </div>

      <StatCards stats={stats} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.85fr)]">
        <GrowthChart value={growthLabel} change="Accrued growth" peakLabel={growthLabel} />
        <ProfileChecklist />
      </div>
    </div>
  );
}
