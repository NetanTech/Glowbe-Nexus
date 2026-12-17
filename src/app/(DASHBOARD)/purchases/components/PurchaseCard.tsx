"use client";

import { PIcon } from "./icons";
import { STATUS_STYLE, displayUrl, type CtaAction, type Purchase } from "./purchases-data";

const NOTE_TONE = {
  warn: "text-[#D97706]",
  ok: "text-[#667085]",
  muted: "text-[#667085]",
};

const smallBtn =
  "inline-flex items-center gap-1.5 rounded-md border border-[#E7EAF0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1B2430] hover:bg-[#F2F4F7]";

export default function PurchaseCard({
  item,
  copied,
  resent,
  onCopy,
  onResend,
  onDetails,
  onCta,
}: {
  item: Purchase;
  copied: boolean;
  resent: boolean;
  onCopy: () => void;
  onResend: () => void;
  onDetails: () => void;
  onCta: (action: CtaAction) => void;
}) {
  const expired = item.status === "Expired";
  const delivering = item.status === "Delivering link";

  return (
    <article className="rounded-xl border border-[#ECEEF2] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <button type="button" onClick={onDetails} className="flex min-w-0 flex-1 items-start gap-3.5 text-left">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F7] text-[#475467]">
            <PIcon name={item.icon} size={18} />
          </span>
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-semibold text-[#1B2430] hover:underline">{item.title}</span>
              <span className="rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-medium text-[#667085]">
                {item.badge}
              </span>
            </span>
            <span className="mt-1 block text-[11px] text-[#8B93A1]">{item.meta}</span>
          </span>
        </button>

        <div className="text-right">
          <p className="text-[14px] font-semibold text-[#1B2430]">{item.price}</p>
          <span className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium ${STATUS_STYLE[item.status]}`}>
            {item.status}
          </span>
        </div>
      </div>

      {delivering ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg bg-[#F2F4F7] px-4 py-3">
          <span className="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#23406A] border-t-transparent" aria-hidden />
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[#1B2430]">Preparing your access link</p>
            <p className="mt-0.5 text-[11px] text-[#667085]">
              Payment is confirmed. Your playlist link will appear here and in your email after access is granted.
            </p>
          </div>
        </div>
      ) : item.playlists && item.playlists.length > 0 && !expired ? (
        <div className="mt-4 space-y-2">
          {item.playlists.map((link) => (
            <div
              key={`${link.title}-${link.url}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8F9FB] px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <PIcon name="link" size={15} className="shrink-0 text-[#667085]" />
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#1B2430]">{link.title}</p>
                  <p className="truncate text-[11px] text-[#8B93A1]">{displayUrl(link.url)}</p>
                </div>
              </div>
              <a href={link.url} target="_blank" rel="noreferrer" className={smallBtn}>
                <PIcon name="external" size={13} />
                Open
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8F9FB] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <PIcon name="link" size={15} className="shrink-0 text-[#667085]" />
            <div className="min-w-0">
              <p className={`text-[12px] font-medium ${expired ? "text-[#8B93A1]" : "text-[#1B2430]"}`}>{item.linkLabel}</p>
              <p className="truncate text-[11px] text-[#8B93A1]">{displayUrl(item.url)}</p>
            </div>
          </div>

          {expired ? (
            <span className="rounded-md border border-[#E7EAF0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#8B93A1]">
              Link expired
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <button type="button" onClick={onCopy} className={smallBtn}>
                <PIcon name={copied ? "checkCircle" : "copy"} size={13} />
                {copied ? "Copied" : "Copy"}
              </button>
              <a href={item.url} target="_blank" rel="noreferrer" className={smallBtn}>
                <PIcon name="external" size={13} />
                Open
              </a>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[11px]">
        <p className={`flex max-w-[min(100%,460px)] items-start gap-1.5 ${NOTE_TONE[item.noteTone]}`}>
          <PIcon
            name={item.noteTone === "warn" ? "clock" : "checkCircle"}
            size={14}
            className={`mt-px shrink-0 ${item.noteTone === "ok" ? "text-[#16A34A]" : ""}`}
          />
          {item.note}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={onResend} className="flex items-center gap-1.5 text-[#475467] hover:text-[#1B2430]">
            <PIcon name={resent ? "checkCircle" : "send"} size={13} />
            {resent ? "Email sent" : "Resend email"}
          </button>
          <button type="button" onClick={onDetails} className="flex items-center gap-1.5 text-[#475467] hover:text-[#1B2430]">
            <PIcon name="receipt" size={13} />
            Receipt
          </button>
          {item.cta ? (
            <button
              type="button"
              onClick={() => onCta(item.cta!.action)}
              className={
                item.cta.primary
                  ? "rounded-lg bg-[#23406A] px-3.5 py-2 font-medium text-white hover:bg-[#1B3354]"
                  : "rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
              }
            >
              {item.cta.label}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
