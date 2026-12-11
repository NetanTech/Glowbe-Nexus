"use client";

import { useState } from "react";
import { AuthApiError, disableTwoFa } from "@/src/lib/auth-api";
import { Dialog, FieldError, Notice, OtpInput, btnPrimary, btnSecondary } from "./ui";

type Props = {
  onClose: () => void;
  onDisabled: () => void;
};

export default function Disable2faModal({ onClose, onDisabled }: Props) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function confirm() {
    if (code.length < 6 || pending) return;
    setPending(true);
    setError("");
    try {
      await disableTwoFa(code);
      onDisabled();
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "Could not turn off 2FA");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      title="Turn off two-factor authentication"
      subtitle="Enter a code from your authenticator app (or a backup code) to confirm."
      icon="warning"
      iconTone="warn"
      onClose={onClose}
    >
      <Notice tone="danger" icon="warning">
        Withdrawals and payout changes will be less protected until you turn 2FA back on.
      </Notice>
      <div className="mt-4">
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            setError("");
          }}
          invalid={!!error}
        />
      </div>
      {error ? <FieldError>{error}</FieldError> : null}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Keep 2FA on
        </button>
        <button type="button" disabled={code.length < 6 || pending} onClick={confirm} className={btnPrimary}>
          {pending ? "Turning off…" : "Turn off"}
        </button>
      </div>
    </Dialog>
  );
}
