import { Suspense } from "react";
import InvestmentsScreen from "./InvestmentsScreen";

export default function InvestmentsPage() {
  return (
    <Suspense fallback={<div className="h-[420px] animate-pulse rounded-xl bg-[#F8F9FB]" />}>
      <InvestmentsScreen />
    </Suspense>
  );
}
