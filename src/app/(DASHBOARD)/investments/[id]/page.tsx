import { Suspense } from "react";
import InvestmentDetail from "./InvestmentDetail";

export default function InvestmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-[420px] animate-pulse rounded-xl bg-[#F8F9FB]" />}>
      {params.then(({ id }) => (
        <InvestmentDetail id={decodeURIComponent(id)} />
      ))}
    </Suspense>
  );
}
