"use client";

import { useEffect, useRef, useState } from "react";
import {
  AuthApiError,
  confirmTwoFaSetup,
  startTwoFaSetup,
  type TwoFaSetup,
} from "@/src/lib/auth-api";
import { Dialog, FieldError, Notice, OtpInput, btnPrimary, btnSecondary } from "./ui";

type Props = {
  onClose: () => void;
  onEnabled: (backupCodes: string[]) => void;
};

export default function Setup2faModal({ onClose, onEnabled }: Props) {
  const [setup, setSetup] = useState<TwoFaSetup | null>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const confirming = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    startTwoFaSetup()
      .then((data) => {
        if (cancelled) return;
        if (!data?.qrDataUrl || !data?.manualKey) {
          setError("Setup response was incomplete. Close and try again.");
          return;
        }
        setSetup(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not start setup");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const digits = code.replace(/\D/g, "").slice(0, 6);

  async function confirm(nextDigits = digits) {
    if (nextDigits.length < 6 || confirming.current) return;
    confirming.current = true;
    setPending(true);
    setError("");
    try {
      const result = await confirmTwoFaSetup(nextDigits);
      onEnabled(result.data?.backupCodes ?? []);
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "Could not verify that code");
      setCode("");
    } finally {
      confirming.current = false;
      setPending(false);
    }
  }

  useEffect(() => {
    if (digits.length === 6 && !pending && !confirming.current) {
      void confirm(digits);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- auto-submit only when digits complete
  }, [digits]);

  function copyKey() {
    if (!setup?.manualKey) return;
    navigator.clipboard?.writeText(setup.manualKey).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Dialog
      title="Set up authenticator app"
      subtitle="Scan the QR code with Google Authenticator or Authy, then enter the 6-digit code."
      icon="device"
      onClose={onClose}
    >
      {loading ? (
        <p className="text-[13px] text-[#667085]">Preparing your secure key…</p>
      ) : setup ? (
        <>
          <div className="flex flex-col items-center gap-3 rounded-xl bg-[#F8F9FB] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qrDataUrl} alt="Authenticator QR code" className="h-[160px] w-[160px] rounded-lg bg-white" />
            <p className="text-center text-[11px] text-[#667085]">Can&apos;t scan? Enter this key manually:</p>
            <button
              type="button"
              onClick={copyKey}
              className="rounded-lg border border-[#E7EAF0] bg-white px-3 py-2 font-mono text-[12px] font-medium text-[#1B2430] hover:bg-[#F2F4F7]"
            >
              {copied ? "Copied" : setup.manualKey}
            </button>
          </div>

          <p className="mb-2 mt-5 text-[12px] text-[#1B2430]">Enter the 6-digit code from your app</p>
          <OtpInput
            value={code}
            onChange={(v) => {
              setCode(v);
              setError("");
            }}
            invalid={!!error}
          />
          {error ? <FieldError>{error}</FieldError> : null}
          {pending ? <p className="mt-2 text-[12px] text-[#667085]">Verifying…</p> : null}

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={onClose} className={btnSecondary} disabled={pending}>
              Cancel
            </button>
            <button
              type="button"
              disabled={digits.length < 6 || pending}
              onClick={() => void confirm()}
              className={btnPrimary}
            >
              {pending ? "Verifying…" : "Turn on 2FA"}
            </button>
          </div>
        </>
      ) : (
        <>
          <Notice tone="danger" icon="warning">
            {error || "Could not start authenticator setup."}
          </Notice>
          <button type="button" onClick={onClose} className={`${btnSecondary} mt-4 w-full`}>
            Close
          </button>
        </>
      )}
    </Dialog>
  );
}
