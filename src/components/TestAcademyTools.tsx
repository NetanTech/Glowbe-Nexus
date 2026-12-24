"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTestPurchase, fetchAcademyCourses, grantTestPurchase } from "@/src/lib/academy-api";
import { readAccessToken } from "@/src/lib/auth-api";

export default function TestAcademyTools({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (process.env.NODE_ENV === "production") return null;

  async function run(grant: boolean) {
    if (!readAccessToken()) {
      router.push("/login?next=/purchases");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const courses = await fetchAcademyCourses();
      const courseId = courses.courses[0]?.id;
      await createTestPurchase({ courseId, grant });
      setMessage(grant ? "Test purchase is ready. Open My Purchases." : "Test purchase is waiting for access.");
      onDone?.();
      if (grant) router.push("/purchases");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not create the test purchase");
    } finally {
      setBusy(false);
    }
  }

  async function grantLatest() {
    setBusy(true);
    setMessage("");
    try {
      await grantTestPurchase();
      setMessage("Access granted. The purchase card should now show the course link.");
      onDone?.();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not grant access");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-[#D0D5DD] bg-[#FFFBEB] px-4 py-4">
      <p className="text-[13px] font-semibold text-[#1B2430]">Temporary test</p>
      <p className="mt-1 text-[12px] leading-5 text-[#667085]">
        These buttons create a real course purchase without charging the wallet, so you can check the academy and
        My Purchases. Remove them after testing.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void run(false)}
          className="rounded-lg border border-[#E7EAF0] bg-white px-3 py-2 text-[12px] font-medium text-[#1B2430] disabled:opacity-60"
        >
          Add pending course purchase
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void run(true)}
          className="rounded-lg bg-[#23406A] px-3 py-2 text-[12px] font-medium text-white disabled:opacity-60"
        >
          Add ready course purchase
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void grantLatest()}
          className="rounded-lg border border-[#E7EAF0] bg-white px-3 py-2 text-[12px] font-medium text-[#1B2430] disabled:opacity-60"
        >
          Grant latest pending access
        </button>
      </div>
      {message ? <p className="mt-2 text-[12px] text-[#344054]">{message}</p> : null}
    </div>
  );
}
