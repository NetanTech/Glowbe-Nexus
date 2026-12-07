"use client";

import { useState } from "react";
import { Dialog, Notice, btnPrimary, btnSecondary } from "./ui";

function makeCodes() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 10 }, () =>
    Array.from({ length: 8 }, (_, i) => (i === 4 ? "-" : "") + alphabet[Math.floor(Math.random() * alphabet.length)]).join(""),
  );
}

const INITIAL = ["K7QF-2MXA", "P3ZD-8WNE", "H9TL-4VCR", "M2YB-6KJS", "R5GU-1PHQ", "W8NC-3DTF", "B4XE-7LMZ", "J6SR-9QAV", "T1KD-5HYW", "F3VP-2NGB"];
const USED = new Set([0, 3]);

export default function BackupCodesModal({ onClose }: { onClose: () => void }) {
  const [codes, setCodes] = useState(INITIAL);
  const [used, setUsed] = useState(USED);
  const [copied, setCopied] = useState(false);

  function copyAll() {
    navigator.clipboard?.writeText(codes.filter((_, i) => !used.has(i)).join("\n")).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Dialog
      title="Backup codes"
      subtitle={`${codes.length - used.size} of ${codes.length} single-use codes remaining. Keep them somewhere safe.`}
      icon="key"
      onClose={onClose}
    >
      <ul className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8F9FB] p-4 font-mono text-[13px]">
        {codes.map((code, i) => (
          <li key={code} className={used.has(i) ? "text-[#98A2B3] line-through" : "text-[#1B2430]"}>
            {code}
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <Notice>Each code works once. Generating new codes cancels all the old ones.</Notice>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setCodes(makeCodes());
            setUsed(new Set());
          }}
          className={btnSecondary}
        >
          Generate new codes
        </button>
        <button type="button" onClick={copyAll} className={btnPrimary}>
          {copied ? "Copied" : "Copy codes"}
        </button>
      </div>
    </Dialog>
  );
}
