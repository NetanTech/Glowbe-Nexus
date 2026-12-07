"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { INITIAL_TICKETS, nowWat, type Attachment, type Ticket } from "./support-data";

type NewTicket = {
  subject: string;
  category: string;
  relatedTxId?: string;
  message: string;
  attachment?: Attachment;
};

type SupportContextValue = {
  tickets: Ticket[];
  createTicket: (input: NewTicket) => string;
  reply: (id: string, body: string, attachment?: Attachment) => void;
  resolve: (id: string) => void;
  reopen: (id: string) => void;
  markRead: (id: string) => void;
};

const SupportContext = createContext<SupportContextValue | null>(null);

export function useSupport() {
  const ctx = useContext(SupportContext);
  if (!ctx) throw new Error("useSupport must be used inside <SupportProvider>");
  return ctx;
}

export function SupportProvider({ children }: { children: ReactNode }) {
  // Replace with data from your API. An empty array shows the "No support tickets yet" state.
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);

  const update = useCallback((id: string, fn: (t: Ticket) => Ticket) => {
    setTickets((list) => list.map((t) => (t.id === id ? fn(t) : t)));
  }, []);

  const createTicket = useCallback((input: NewTicket) => {
    const now = nowWat();
    const id = `TCK-${Math.floor(10500 + Math.random() * 89000)}`;
    const ticket: Ticket = {
      id,
      subject: input.subject,
      category: input.category,
      status: "Open",
      priority: "Normal",
      openedAt: now.full,
      lastReplyAt: now.full,
      updated: "Just now",
      relatedTxId: input.relatedTxId,
      messages: [
        { id: "m1", author: "user", name: "You", time: now.short, body: input.message, attachment: input.attachment },
      ],
    };
    setTickets((list) => [ticket, ...list]);
    return id;
  }, []);

  const reply = useCallback(
    (id: string, body: string, attachment?: Attachment) => {
      const now = nowWat();
      update(id, (t) => ({
        ...t,
        lastReplyAt: now.full,
        updated: "Just now",
        status: t.status === "Awaiting reply" ? "In progress" : t.status,
        messages: [...t.messages, { id: `m${t.messages.length + 1}`, author: "user", name: "You", time: now.short, body, attachment }],
      }));
    },
    [update],
  );

  const resolve = useCallback(
    (id: string) => {
      const now = nowWat();
      update(id, (t) => ({
        ...t,
        status: "Resolved",
        updated: "Just now",
        messages: [...t.messages, { id: `m${t.messages.length + 1}`, author: "system", time: now.short, body: "Marked as resolved by you" }],
      }));
    },
    [update],
  );

  const reopen = useCallback(
    (id: string) => {
      const now = nowWat();
      update(id, (t) => ({
        ...t,
        status: "Open",
        updated: "Just now",
        messages: [...t.messages, { id: `m${t.messages.length + 1}`, author: "system", time: now.short, body: "Reopened by you" }],
      }));
    },
    [update],
  );

  const markRead = useCallback((id: string) => update(id, (t) => (t.unread ? { ...t, unread: false } : t)), [update]);

  return (
    <SupportContext.Provider value={{ tickets, createTicket, reply, resolve, reopen, markRead }}>
      {children}
    </SupportContext.Provider>
  );
}
