"use client";

import { useEffect, useState } from "react";
import { Dialog, FieldError, Notice, OtpInput, btnPrimary, btnSecondary } from "./ui";

const RESEND_SECONDS = 42;

export function maskPhone(phone: string) {
  const digits = phone.replace(/\s/g, "");
  if (digits.length < 10) return phone;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ••• ${digits.slice(-4)}`;
}

export default function VerifyPhoneModal({
  phone,
  onClose,
  onChangeNumber,
  onVerified,
}: {
  phone: string;
  onClose: () => void;
  onChangeNumber: () => void;
  onVerified: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [seconds]);

  function verify() {
    if (code === "000000") return setError("That code is incorrect. Check the SMS and try again.");
    onVerified();
  }

  return (
    <Dialog
      title="Verify your new phone number"
      subtitle={`We sent a 6-digit code to ${maskPhone(phone)}. It expires in 5 minutes.`}
      onClose={onClose}
    >
      <OtpInput
        value={code}
        onChange={(v) => {
          setCode(v);
          setError("");
        }}
        invalid={!!error}
      />
      {error && <FieldError>{error}</FieldError>}

      <div className="mt-3 flex items-center justify-between text-[11px]">
        {seconds > 0 ? (
          <span className="text-[#8B93A1]">Resend code in 0:{String(seconds).padStart(2, "0")}</span>
        ) : (
          <button type="button" onClick={() => setSeconds(RESEND_SECONDS)} className="font-medium text-[#23406A] hover:underline">
            Resend code
          </button>
        )}
        <button type="button" onClick={onChangeNumber} className="font-medium text-[#23406A] hover:underline">
          Change number
        </button>
      </div>

      <div className="mt-4">
        <Notice>This number will also receive your SMS security codes. We&apos;ll email you to confirm the change.</Notice>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Cancel
        </button>
        <button type="button" disabled={code.length < 6} onClick={verify} className={btnPrimary}>
          Verify
        </button>
      </div>
    </Dialog>
  );
}
