import { Suspense } from "react";
import TicketDetail from "../components/TicketDetail";

export default function TicketPage({ params }: { params: Promise<{ ticketId: string }> }) {
  return (
    <Suspense fallback={<div className="h-[420px] animate-pulse rounded-xl bg-[#F8F9FB]" />}>
      {params.then(({ ticketId }) => (
        <TicketDetail ticketId={decodeURIComponent(ticketId)} />
      ))}
    </Suspense>
  );
}
