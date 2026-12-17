"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { fetchCurrentUser } from "@/src/lib/auth-api";
import { SIcon } from "./icons";
import { useSupport } from "./SupportContext";
import {
  RELATED_TRANSACTIONS,
  STATUS_STYLE,
  fileError,
  formatBytes,
  type Attachment,
  type TicketMessage,
} from "./support-data";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function AttachmentChip({ file }: { file: Attachment }) {
  return (
    <div className="mt-3 inline-flex items-center gap-2.5 rounded-lg border border-[#E7EAF0] bg-white px-3 py-2">
      <SIcon name="file" size={15} className="text-[#475467]" />
      <div>
        <p className="text-[12px] font-medium text-[#1B2430]">{file.name}</p>
        <p className="text-[10px] text-[#8B93A1]">{file.size}</p>
      </div>
    </div>
  );
}

function Message({ msg, userInitials }: { msg: TicketMessage; userInitials: string }) {
  if (msg.author === "system") {
    return (
      <div className="flex items-center gap-3 py-1 text-[11px] text-[#8B93A1]">
        <span className="h-px flex-1 bg-[#ECEEF2]" />
        <span className="text-center">
          {msg.body} · {msg.time}
        </span>
        <span className="h-px flex-1 bg-[#ECEEF2]" />
      </div>
    );
  }

  const isUser = msg.author === "user";
  return (
    <div className="flex gap-3">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
          isUser ? "bg-[#23406A] text-white" : "bg-[#E7F6EC] text-[#16A34A]"
        }`}
      >
        {isUser ? userInitials : initials(msg.name ?? "Support")}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[13px] font-semibold text-[#1B2430]">{msg.name}</p>
          {!isUser && (
            <span className="rounded-full bg-[#EAF1FB] px-2 py-0.5 text-[10px] font-medium text-[#23406A]">Support</span>
          )}
          <p className="text-[11px] text-[#8B93A1]">{msg.time}</p>
        </div>
        <div className={`mt-2 rounded-xl rounded-tl-sm px-4 py-3 ${isUser ? "bg-[#F8F9FB]" : "bg-[#EEF1F4]"}`}>
          <p className="whitespace-pre-line text-[13px] leading-relaxed text-[#344054]">{msg.body}</p>
          {msg.attachment && <AttachmentChip file={msg.attachment} />}
        </div>
      </div>
    </div>
  );
}

export default function TicketDetail({ ticketId }: { ticketId: string }) {
  const { tickets, loading, reply, resolve, reopen, markRead } = useSupport();
  const ticket = tickets.find((t) => t.id === ticketId);
  const [userInitials, setUserInitials] = useState("YO");
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<(Attachment & { error: string | null }) | null>(null);
  const [replyError, setReplyError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const messageCount = ticket?.messages.length ?? 0;

  useEffect(() => {
    if (ticket?.unread) markRead(ticket.id);
  }, [ticket?.id, ticket?.unread, markRead]);

  useEffect(() => {
    let cancelled = false;
    fetchCurrentUser().then((user) => {
      if (!cancelled && user?.name) setUserInitials(initials(user.name));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messageCount]);

  if (loading && !ticket) {
    return <p className="py-10 text-[13px] text-[#667085]">Loading ticket…</p>;
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-[#ECEEF2] bg-white px-6 py-16 text-center">
        <h1 className="text-[18px] font-semibold text-[#1B2430]">Ticket not found</h1>
        <p className="mt-2 text-[13px] text-[#667085]">We couldn&apos;t find #{ticketId}. It may have been removed.</p>
        <Link
          href="/support"
          className="mt-5 rounded-lg bg-[#23406A] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#1B3354]"
        >
          Back to Help &amp; Support
        </Link>
      </div>
    );
  }

  const resolved = ticket.status === "Resolved";
  const related = ticket.relatedTxId
    ? RELATED_TRANSACTIONS.find((t) => t.id === ticket.relatedTxId) || {
        id: ticket.relatedTxId,
        kind: "Wallet activity",
        amount: "",
        status: "Linked",
        href: "/wallet",
      }
    : undefined;
  const lastResolve = [...ticket.messages].reverse().find((m) => m.author === "system" && m.body.startsWith("Marked as resolved"));
  const resolver = lastResolve?.body.replace("Marked as resolved by ", "");

  function send(e: Pick<FormEvent, "preventDefault">) {
    e.preventDefault();
    if (!ticket) return;
    if (!draft.trim()) return setReplyError("Write a message before sending.");
    if (file?.error) return setReplyError(file.error);
    void reply(ticket.id, draft.trim(), file ? { name: file.name, size: file.size } : undefined).catch((err) => {
      setReplyError(err instanceof Error ? err.message : "Could not send the reply");
    });
    setDraft("");
    setFile(null);
    setReplyError("");
  }

  const details: [string, React.ReactNode][] = [
    [
      "Status",
      <span key="s" className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[ticket.status]}`}>
        {ticket.status}
      </span>,
    ],
    ["Category", ticket.category],
    ["Priority", ticket.priority],
    [
      "Assigned to",
      ticket.assignee ? (
        <span key="a" className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E7F6EC] text-[9px] font-semibold text-[#16A34A]">
            {initials(ticket.assignee)}
          </span>
          {ticket.assignee}
        </span>
      ) : (
        "Unassigned"
      ),
    ],
    ["Opened", ticket.openedAt],
    ["Last reply", ticket.lastReplyAt],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-[#8B93A1]">
            <Link href="/support" className="flex items-center gap-1.5 hover:text-[#1B2430]">
              <SIcon name="back" size={14} />
              Help &amp; Support
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-[#1B2430]">{ticket.id}</span>
          </nav>
          <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">{ticket.subject}</h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            #{ticket.id} · Opened {ticket.openedAt} WAT
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-[12px] font-medium ${STATUS_STYLE[ticket.status]}`}>{ticket.status}</span>
          {!resolved && (
            <button
              type="button"
              onClick={() => resolve(ticket.id)}
              className="flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
            >
              <SIcon name="checkCircle" size={15} />
              Mark as resolved
            </button>
          )}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="overflow-hidden rounded-xl border border-[#ECEEF2] bg-white">
          <div className="max-h-[60vh] space-y-6 overflow-y-auto p-5 sm:p-6">
            {ticket.messages.map((m) => (
              <Message key={m.id} msg={m} userInitials={userInitials} />
            ))}
            <div ref={endRef} />
          </div>

          {resolved ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEEF2] px-5 py-4 sm:px-6">
              <div>
                <p className="text-[13px] font-semibold text-[#1B2430]">This ticket is resolved</p>
                <p className="mt-0.5 text-[11px] text-[#8B93A1]">
                  Still need help with this? Reopen it and {resolver && resolver !== "you" ? resolver : "our team"} will pick it
                  back up.
                </p>
              </div>
              <button
                type="button"
                onClick={() => reopen(ticket.id)}
                className="flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2 text-[12px] font-medium text-[#1B2430] hover:bg-[#F8F9FB]"
              >
                <SIcon name="refresh" size={15} />
                Reopen ticket
              </button>
            </div>
          ) : (
            <form onSubmit={send} className="border-t border-[#ECEEF2] p-5 sm:p-6">
              <textarea
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (replyError) setReplyError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(e);
                }}
                rows={3}
                placeholder="Write a reply..."
                className="w-full resize-none rounded-xl border border-[#D0D5DD] px-4 py-3 text-[13px] text-[#1B2430] outline-none placeholder:text-[#98A2B3] focus:border-[#23406A]"
              />

              {file && (
                <div
                  className={`mt-2 flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-[12px] ${
                    file.error ? "bg-[#FEF1F1] text-[#DC2626]" : "bg-[#F8F9FB] text-[#1B2430]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <SIcon name="file" size={14} />
                    <span className="truncate">
                      {file.name} · {file.size}
                    </span>
                  </span>
                  <button type="button" onClick={() => setFile(null)} className="shrink-0 font-medium hover:underline">
                    Remove
                  </button>
                </div>
              )}

              {replyError && <p className="mt-2 text-[11px] text-[#DC2626]">{replyError}</p>}

              <input
                ref={fileRef}
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setFile({ name: f.name, size: formatBytes(f.size), error: fileError(f) });
                  e.target.value = "";
                }}
              />

              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-1.5 text-[12px] font-medium text-[#475467] hover:text-[#1B2430]"
                >
                  <SIcon name="clip" size={15} />
                  Attach file
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#1B3354]"
                >
                  <SIcon name="send" size={14} />
                  Send reply
                </button>
              </div>
              <p className="mt-3 text-[11px] text-[#8B93A1]">You&apos;ll get an email whenever our team replies.</p>
            </form>
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
            <h2 className="text-[14px] font-semibold text-[#1B2430]">Ticket details</h2>
            <dl className="mt-4 space-y-3 text-[12px]">
              {details.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <dt className="text-[#667085]">{label}</dt>
                  <dd className="text-right font-medium text-[#1B2430]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {related && (
            <div className="rounded-xl border border-[#ECEEF2] bg-white p-5">
              <h2 className="text-[14px] font-semibold text-[#1B2430]">Related transaction</h2>
              <Link
                href={related.href}
                className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#F8F9FB] p-3.5 transition-colors hover:bg-[#F2F4F7]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#475467]">
                    <SIcon name="swap" size={15} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-medium text-[#1B2430]">
                      {related.amount ? `${related.kind} · ${related.amount}` : related.kind}
                    </span>
                    <span className="block truncate text-[11px] text-[#8B93A1]">
                      {related.id} · {related.status}
                    </span>
                  </span>
                </span>
                <SIcon name="arrowRight" size={15} className="shrink-0 text-[#475467]" />
              </Link>
            </div>
          )}

          <div className="flex gap-2.5 rounded-xl bg-[#F2F4F7] p-4 text-[11px] leading-relaxed text-[#667085]">
            <SIcon name="headset" size={15} className="mt-px shrink-0 text-[#475467]" />
            Support hours: Mon-Sat, 8am-6pm WAT. Replies usually arrive within a few hours.
          </div>
        </aside>
      </div>
    </div>
  );
}
