"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { fetchWalletLedger } from "@/src/lib/wallet-api";
import { SIcon } from "./icons";
import {
  CATEGORIES,
  fileError,
  formatBytes,
  type Attachment,
} from "./support-data";

type PickedFile = { name: string; size: string; error: string | null };

const field =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-[13px] text-[#1B2430] outline-none placeholder:text-[#98A2B3] focus:border-[#23406A]";

export default function NewTicketModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (input: { subject: string; category: string; relatedTxId?: string; message: string; attachment?: Attachment }) => void;
}) {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [relatedTxId, setRelatedTxId] = useState("");
  const [relatedOptions, setRelatedOptions] = useState<{ id: string; label: string }[]>([]);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<PickedFile | null>(null);
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const subjectError = touched && !subject.trim() ? "Please add a subject so we can route your ticket." : "";
  const messageError = touched && !message.trim() ? "Tell us what's happening so we can help." : "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    fetchWalletLedger(30)
      .then((entries) => {
        if (cancelled) return;
        const seen = new Set<string>();
        setRelatedOptions(
          entries.flatMap((entry) => {
            if (!entry.reference || seen.has(entry.reference)) return [];
            seen.add(entry.reference);
            const amount = Number(entry.amount).toLocaleString(undefined, { maximumFractionDigits: 2 });
            return [{ id: entry.reference, label: `${entry.reference} · ${entry.currency} ${amount}` }];
          })
        );
      })
      .catch(() => {
        if (!cancelled) setRelatedOptions([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function pick(f: File | undefined) {
    if (!f) return;
    setFile({ name: f.name, size: formatBytes(f.size), error: fileError(f) });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!subject.trim() || !message.trim() || file?.error) return;
    onSubmit({
      subject: subject.trim(),
      category,
      relatedTxId: relatedTxId || undefined,
      message: message.trim(),
      attachment: file ? { name: file.name, size: file.size } : undefined,
    });
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#1B2430]/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-label="Open a support ticket"
        className="my-auto w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[17px] font-semibold text-[#1B2430]">Open a support ticket</h2>
            <p className="mt-1 text-[12px] text-[#667085]">
              Tell us what&apos;s happening. We reply by email and in-app, usually within 24 hours.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-[#1B2430] hover:bg-[#F2F4F7]">
            <SIcon name="close" size={18} />
          </button>
        </div>

        <label className="mt-5 block">
          <span className="text-[12px] font-medium text-[#1B2430]">Subject</span>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Add a short subject"
            maxLength={120}
            aria-invalid={!!subjectError}
            className={`mt-2 ${field} ${subjectError ? "border-[#F04438]" : "border-[#E7EAF0]"}`}
          />
          {subjectError && (
            <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#DC2626]">
              <SIcon name="warning" size={13} />
              {subjectError}
            </span>
          )}
        </label>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[12px] font-medium text-[#1B2430]">Category</span>
            <span className="relative mt-2 flex items-center">
              <SIcon name="swap" size={15} className="pointer-events-none absolute left-3 text-[#475467]" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`${field} appearance-none border-[#E7EAF0] pl-9 pr-9`}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <SIcon name="chevron" size={14} className="pointer-events-none absolute right-3 text-[#667085]" />
            </span>
          </label>

          <label className="block">
            <span className="text-[12px] font-medium text-[#1B2430]">Related transaction (optional)</span>
            <span className="relative mt-2 flex items-center">
              <select
                value={relatedTxId}
                onChange={(e) => setRelatedTxId(e.target.value)}
                className={`${field} appearance-none border-[#E7EAF0] pr-9`}
              >
                <option value="">None</option>
                {relatedOptions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <SIcon name="chevron" size={14} className="pointer-events-none absolute right-3 text-[#667085]" />
            </span>
          </label>
        </div>

        <label className="mt-4 block">
          <span className="text-[12px] font-medium text-[#1B2430]">Message</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="Describe the issue, including dates and amounts if relevant"
            aria-invalid={!!messageError}
            className={`mt-2 resize-none ${field} leading-relaxed ${messageError ? "border-[#F04438]" : "border-[#E7EAF0]"}`}
          />
          <span className={`mt-1.5 block text-[11px] ${messageError ? "text-[#DC2626]" : "text-[#8B93A1]"}`}>
            {messageError || "Please don't share passwords, full card numbers or 2FA codes."}
          </span>
        </label>

        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.pdf"
          className="hidden"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {file ? (
          <div
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border p-4 ${
              file.error ? "border-[#FCD5D5] bg-[#FEF1F1]" : "border-[#E7EAF0] bg-[#F8F9FB]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#475467]">
                <SIcon name="file" size={15} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium text-[#1B2430]">
                  {file.name} · {file.size}
                </p>
                {file.error && <p className="mt-0.5 text-[11px] text-[#DC2626]">{file.error}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFile(null)}
              className={`shrink-0 text-[12px] font-medium hover:underline ${file.error ? "text-[#DC2626]" : "text-[#23406A]"}`}
            >
              Remove
            </button>
          </div>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files?.[0]);
            }}
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border border-dashed p-4 transition-colors ${
              dragging ? "border-[#23406A] bg-[#F5F8FC]" : "border-[#D0D5DD] bg-[#FAFBFD]"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#475467]">
                <SIcon name="upload" size={15} />
              </span>
              <div>
                <p className="text-[12px] font-medium text-[#1B2430]">Add a screenshot or file (optional)</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">PNG, JPG or PDF, up to 10 MB</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="shrink-0 text-[12px] font-medium text-[#23406A] hover:underline"
            >
              Browse
            </button>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E7EAF0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
          >
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#1B3354]">
            Submit ticket
          </button>
        </div>
      </form>
    </div>
  );
}
