"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { readAccessToken } from "@/src/lib/auth-api";
import { fetchMoniepointAccount, type MoniepointAccount } from "@/src/lib/wallet-api";
import { CongratulationIcon } from "../../../../../public/svgs/svg";

export default function Congratulations() {
  const router = useRouter();
  const [account, setAccount] = useState<MoniepointAccount | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!readAccessToken()) return;
    let active = true;
    fetchMoniepointAccount()
      .then((found) => {
        if (active) setAccount(found);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function copyNumber() {
    if (!account) return;
    await navigator.clipboard.writeText(account.accountNumber).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center">
        <CongratulationIcon className="h-16 w-16" />
      </div>

      <h1 className="mt-6 text-center text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
        Successful
      </h1>
      <p className="mt-2 max-w-[340px] text-center text-[14px] leading-relaxed text-muted">
        {account
          ? "Your account and NGN wallet are ready. Transfer to the account below to fund your wallet."
          : "Your account has been successfully created. Make your first investment or course"}
      </p>

      {account ? (
        <div className="mt-6 w-full rounded-2xl border border-line bg-[#F8FAFC] px-4 py-4">
          <p className="text-[12px] text-muted">{account.bankName}</p>
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="font-mono text-[20px] font-semibold tracking-wider text-foreground">
              {account.displayNumber}
            </p>
            <button
              type="button"
              onClick={copyNumber}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-[#F3F4F6]"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 truncate text-[12px] text-muted">{account.accountName}</p>
          {account.sandbox ? (
            <p className="mt-2 text-[11px] text-[#9A3412]">Test account. Real Moniepoint keys are not configured yet.</p>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => router.push("/dashboard")}
        className="btn-primary mt-8 w-full rounded-xl px-4 py-3.5 text-sm font-semibold"
      >
        Proceed to Dashboard
      </button>
    </div>
  );
}
