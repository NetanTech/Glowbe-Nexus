"use client";

import { useState } from "react";
import Modal, { ModalHeader, btnSecondary } from "../../wallet/components/Modal";
import { formatMoney, type Currency } from "../../wallet/components/wallet-utils";
import type { Placement } from "../investments-data";

function formatVal(usd: number, currency: Currency) {
  return formatMoney(currency === "USD" ? usd : usd * 1580, currency);
}

export default function EarlyExitNoticeModal({
  placement,
  onClose,
  onSubmit,
}: {
  placement: Placement;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const currency = placement.currency;
  const [understood, setUnderstood] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const canSubmit = understood && confirmText.trim().toUpperCase() === "EXIT";

  const noticeDate = placement.noticeDate ?? "24 Nov 2026";
  const releaseDate = placement.releaseDate ?? "22 Feb 2027";
  const noticeDays = placement.noticeDaysLeft ?? 90;
  const growthLabel = formatVal(placement.growthUsd, currency);
  const principalLabel = formatVal(placement.principalUsd, currency);

  return (
    <Modal label="Give notice of early withdrawal" onClose={onClose} width="max-w-[560px]">
      <ModalHeader
        title="Give notice of early withdrawal"
        subtitle={`${placement.name} · ${placement.id}`}
        onClose={onClose}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-4">
          <p className="text-[12px] font-medium text-[#B42318]">If you exit early</p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-[#1B2430]">
            {principalLabel}
          </p>
          <p className="mt-1 text-[12px] text-[#B42318]">
            Principal only on Mon {releaseDate}
          </p>
        </div>
        <div className="rounded-xl border border-[#E7E7E7] bg-white p-4">
          <p className="text-[12px] font-medium text-[#667085]">If you stay to maturity</p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-[#1B2430]">
            {formatVal(placement.projectedMaturityUsd, currency)}
          </p>
          <p className="mt-1 text-[12px] text-[#8B93A1]">
            Projected on {placement.maturity} (illustrative)
          </p>
        </div>
      </div>

      <dl className="mt-5 space-y-3 border-t border-[#F2F4F7] pt-4 text-[13px]">
        {[
          ["Value today", formatVal(placement.currentUsd, currency), "text-[#1B2430]"],
          ["Accrued growth you will forfeit", `-${growthLabel}`, "text-[#D92D20]"],
          ["Principal returned to you", principalLabel, "text-[#1B2430]"],
          ["Notice date", `Today, ${noticeDate}`, "text-[#1B2430]"],
          ["Release date", `Monday, ${releaseDate} (${noticeDays} days)`, "text-[#1B2430]"],
        ].map(([label, value, valueClass]) => (
          <div key={label} className="flex items-start justify-between gap-3">
            <dt className="text-[#8B93A1]">{label}</dt>
            <dd className={`text-right font-medium ${valueClass}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 rounded-xl border border-[#E7EAF0] bg-[#FAFBFD] p-4">
        <p className="text-[13px] font-semibold text-[#1B2430]">What happens next</p>
        <ul className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-[#667085]">
          <li>Growth stops today and no further interest is paid.</li>
          <li>Your principal is released to available balance on {releaseDate}.</li>
          <li>You can cancel this notice any time before the release date.</li>
        </ul>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={understood}
          onChange={(e) => setUnderstood(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#D0D5DD] text-[#23406A] focus:ring-[#23406A]"
        />
        <span className="text-[13px] leading-relaxed text-[#1B2430]">
          I understand I will forfeit {growthLabel} of accrued growth and receive {principalLabel}{" "}
          on Monday, {releaseDate}.
        </span>
      </label>

      <label className="mt-4 block">
        <span className="text-[12px] font-medium text-[#667085]">Type &apos;EXIT&apos; to confirm</span>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="EXIT"
          className="mt-1.5 w-full rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[14px] text-[#1B2430] outline-none placeholder:text-[#98A2B3] focus:border-[#23406A]"
        />
      </label>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Keep my investment
        </button>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={onSubmit}
          className="w-full rounded-lg bg-[#D92D20] px-4 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#B42318] disabled:cursor-not-allowed disabled:bg-[#FECACA] disabled:text-white"
        >
          Submit notice
        </button>
      </div>
    </Modal>
  );
}
