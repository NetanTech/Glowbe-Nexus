"use client";

import { useState } from "react";
import { AuthApiError, regenerateBackupCodes } from "@/src/lib/auth-api";
import { Dialog, FieldError, Notice, OtpInput, btnPrimary, btnSecondary } from "./ui";

type Props = {
  onClose: () => void;
  remaining: number;
  /** Fresh codes from setup or regenerate (plaintext shown once). */
  freshCodes?: string[] | null;
  onRegenerated?: (codes: string[], remaining: number) => void;
};

export default function BackupCodesModal({ onClose, remaining, freshCodes, onRegenerated }: Props) {
  const [codes, setCodes] = useState<string[] | null>(freshCodes?.length ? freshCodes : null);
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState<"list" | "confirm">("list");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function copyAll() {
    if (!codes?.length) return;
    navigator.clipboard?.writeText(codes.join("\n")).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function regenerate() {
    if (code.length < 6 || pending) return;
    setPending(true);
    setError("");
    try {
      const result = await regenerateBackupCodes(code);
      const next = result.data?.backupCodes ?? [];
      setCodes(next);
      setStep("list");
      setCode("");
      onRegenerated?.(next, result.data?.backupCodesRemaining ?? next.length);
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "Could not generate new codes");
    } finally {
      setPending(false);
    }
  }

  if (step === "confirm") {
    return (
      <Dialog
        title="Generate new backup codes"
        subtitle="Enter a code from your authenticator app. This cancels all previous backup codes."
        icon="key"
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
        {error ? <FieldError>{error}</FieldError> : null}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setStep("list")} className={btnSecondary}>
            Back
          </button>
          <button type="button" disabled={code.length < 6 || pending} onClick={regenerate} className={btnPrimary}>
            {pending ? "Generating…" : "Generate"}
          </button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      title="Backup codes"
      subtitle={
        codes
          ? "Copy these now. We only show them once. Each code works one time."
          : `${remaining} single-use codes remaining. We can't show old codes again; generate new ones if you lost them.`
      }
      icon="key"
      onClose={onClose}
    >
      {codes ? (
        <ul className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8F9FB] p-4 font-mono text-[13px] text-[#1B2430]">
          {codes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      ) : (
        <Notice>
          For security, backup codes are hashed after you leave this screen. Generate a new set if you need to see them again.
        </Notice>
      )}

      <div className="mt-4">
        <Notice>Each code works once. Generating new codes cancels all the old ones.</Notice>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setStep("confirm")} className={btnSecondary}>
          Generate new codes
        </button>
        <button type="button" onClick={codes ? copyAll : onClose} className={btnPrimary} disabled={codes ? false : false}>
          {codes ? (copied ? "Copied" : "Copy codes") : "Done"}
        </button>
      </div>
    </Dialog>
  );
}
