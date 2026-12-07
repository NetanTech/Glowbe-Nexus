"use client";

import { useSearchParams } from "next/navigation";

export default function ResetNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("reset") !== "success") return null;

  return (
    <p className="mb-6 rounded-xl bg-[#E7F6EC] px-4 py-3 text-[13px] font-medium text-[#166534]">
      Your password has been reset. Sign in with your new password.
    </p>
  );
}
