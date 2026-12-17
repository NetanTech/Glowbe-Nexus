"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { SupportEmptyIcon } from "../../../../../public/svgs/svg";
import { SIcon, type SIconName } from "./icons";
import NewTicketModal from "./NewTicketModal";
import { useSupport } from "./SupportContext";
import { FAQS, STATUS_STYLE, SUPPORT_EMAIL, SUPPORT_PHONE, type TicketFilter } from "./support-data";

function ContactCard({
  icon,
  title,
  body,
  action,
}: {
  icon: SIconName;
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <article className="rounded-xl border border-[#ECEEF2] bg-white p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F7] text-[#23406A]">
        <SIcon name={icon} size={16} />
      </span>
      <h2 className="mt-4 text-[14px] font-semibold text-[#1B2430]">{title}</h2>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">{body}</p>
      <div className="mt-4">{action}</div>
    </article>
  );
}

const linkBtn = "inline-flex items-center gap-1.5 text-[12px] font-medium text-[#23406A] hover:underline";

export default function SupportHome() {
  const router = useRouter();
  const { tickets, loading, createTicket } = useSupport();
  const [ticketError, setTicketError] = useState("");
  const [filter, setFilter] = useState<TicketFilter>("Open");
  const [openFaq, setOpenFaq] = useState(0);
  const [faqQuery, setFaqQuery] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const counts = {
    Open: tickets.filter((t) => t.status !== "Resolved").length,
    Resolved: tickets.filter((t) => t.status === "Resolved").length,
    All: tickets.length,
  };

  const filtered = useMemo(() => {
    if (filter === "All") return tickets;
    if (filter === "Resolved") return tickets.filter((t) => t.status === "Resolved");
    return tickets.filter((t) => t.status !== "Resolved");
  }, [tickets, filter]);

  const faqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return q ? FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : FAQS;
  }, [faqQuery]);

  function copySupportEmail() {
    navigator.clipboard?.writeText(SUPPORT_EMAIL).catch(() => undefined);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  }

  const openModal = () => setModalOpen(true);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-[#1B2430] sm:text-[24px]">Help &amp; Support</h1>
          <p className="mt-1 text-[13px] text-[#8B93A1]">
            Find answers fast, or open a ticket and our team will reply by email and in-app.
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1B3354]"
        >
          <SIcon name="plus" size={15} />
          New ticket
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <ContactCard
          icon="ticket"
          title="Open a support ticket"
          body="Best for account, wallet or investment questions. Replies within 24 hours."
          action={
            <button type="button" onClick={openModal} className={linkBtn}>
              New ticket <SIcon name="arrowRight" size={13} />
            </button>
          }
        />
        <ContactCard
          icon="mail"
          title="Email us"
          body={`${SUPPORT_EMAIL} · Mon-Sat, 8am-6pm WAT`}
          action={
            <button type="button" onClick={copySupportEmail} className={linkBtn}>
              {copiedEmail ? "Email copied" : "Copy email"} <SIcon name={copiedEmail ? "checkCircle" : "arrowRight"} size={13} />
            </button>
          }
        />
        <ContactCard
          icon="phone"
          title="Call or WhatsApp"
          body={`${SUPPORT_PHONE} · Mon-Fri, 9am-5pm WAT`}
          action={
            <a href={`tel:${SUPPORT_PHONE.replace(/\s/g, "")}`} className={linkBtn}>
              Call now <SIcon name="arrowRight" size={13} />
            </a>
          }
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)]">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[16px] font-semibold text-[#1B2430]">Your tickets</h2>
            <div className="flex items-center gap-1 rounded-full bg-[#F8F9FB] p-1">
              {(Object.keys(counts) as TicketFilter[]).map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setFilter(label)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] transition-colors ${
                    filter === label ? "bg-white font-medium text-[#1B2430] shadow-xs" : "text-[#667085] hover:text-[#1B2430]"
                  }`}
                >
                  {label}
                  <span className="text-[11px] text-[#8B93A1]">{counts[label]}</span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="py-10 text-center text-[13px] text-[#667085]">Loading tickets…</p>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-[#ECEEF2] bg-white px-6 py-12 text-center sm:px-10">
              <div className="flex min-h-[66px] w-full max-w-[170px] items-center justify-center" aria-hidden>
                <SupportEmptyIcon className="h-[66px] w-[170px] shrink-0" />
              </div>
              <h3 className="mt-6 text-[16px] font-semibold text-[#1B2430]">No support tickets yet</h3>
              <p className="mt-2 max-w-[420px] text-[12px] leading-relaxed text-[#667085]">
                Questions about a payment, investment or course link? Open a ticket and we&apos;ll reply within 24 hours.
              </p>
              <button
                type="button"
                onClick={openModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#23406A] px-4 py-2.5 text-[12px] font-medium text-white hover:bg-[#1B3354]"
              >
                <SIcon name="plus" size={14} />
                Open a ticket
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#ECEEF2] bg-white">
              <table className="w-full min-w-[560px] text-left text-[13px]">
                <thead className="border-b border-[#ECEEF2] bg-[#FAFBFD] text-[12px] text-[#667085]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Ticket</th>
                    <th className="px-3 py-3 font-medium">Category</th>
                    <th className="px-3 py-3 font-medium">Last update</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="w-10 px-3 py-3" aria-label="Open" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F4F7]">
                  {filtered.map((t) => (
                    <tr key={t.id} onClick={() => router.push(`/support/${t.id}`)} className="cursor-pointer hover:bg-[#FAFBFD]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-2.5">
                          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${t.unread ? "bg-[#23406A]" : "bg-transparent"}`} />
                          <div className="min-w-0">
                            <p className={`truncate text-[#1B2430] ${t.unread ? "font-semibold" : "font-medium"}`}>{t.subject}</p>
                            <p className="text-[11px] text-[#8B93A1]">#{t.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[11px] text-[#475467]">{t.category}</span>
                      </td>
                      <td className="px-3 py-3.5 text-[12px] text-[#667085]">{t.updated}</td>
                      <td className="px-3 py-3.5">
                        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[t.status]}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <Link
                          href={`/support/${t.id}`}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Open ${t.id}`}
                          className="inline-flex rounded-md p-1 text-[#8B93A1] hover:bg-[#F2F4F7] hover:text-[#1B2430]"
                        >
                          <SIcon name="arrowRight" size={15} />
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-[12px] text-[#8B93A1]">
                        No {filter.toLowerCase()} tickets.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#ECEEF2] bg-white p-5">
          <h2 className="text-[16px] font-semibold text-[#1B2430]">Frequently asked</h2>

          <label className="mt-4 flex items-center gap-2 rounded-lg bg-[#F2F4F7] px-3 py-2">
            <SIcon name="search" size={14} className="text-[#8B93A1]" />
            <input
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search help articles"
              className="w-full bg-transparent text-[12px] text-[#1B2430] outline-none placeholder:text-[#8B93A1]"
            />
          </label>

          <div className="mt-2 divide-y divide-[#F2F4F7]">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 text-left text-[13px] font-medium text-[#1B2430]"
                  >
                    <span>{item.q}</span>
                    <SIcon
                      name="chevron"
                      size={14}
                      className={`shrink-0 text-[#8B93A1] transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && <p className="mt-2 text-[12px] leading-relaxed text-[#667085]">{item.a}</p>}
                </div>
              );
            })}

            {faqs.length === 0 && (
              <p className="py-6 text-center text-[12px] text-[#8B93A1]">No articles match. Try another word or open a ticket.</p>
            )}
          </div>

          <Link href="/#faq" className={`mt-2 ${linkBtn}`}>
            Visit the help centre <SIcon name="arrowRightCircle" size={14} />
          </Link>
        </section>
      </div>

      {ticketError ? <p className="text-[13px] text-red-600">{ticketError}</p> : null}
      {modalOpen && (
        <NewTicketModal
          onClose={() => setModalOpen(false)}
          onSubmit={(input) => {
            setTicketError("");
            void createTicket(input)
              .then((id) => {
                setModalOpen(false);
                router.push(`/support/${id}`);
              })
              .catch((err) => {
                setTicketError(err instanceof Error ? err.message : "Could not open the ticket");
              });
          }}
        />
      )}
    </div>
  );
}
