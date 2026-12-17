"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  createSupportTicket,
  fetchSupportTickets,
  markSupportTicketRead,
  reopenSupportTicket,
  replySupportTicket,
  resolveSupportTicket,
} from "@/src/lib/support-api";
import type { Attachment, Ticket } from "./support-data";

type NewTicket = {
  subject: string;
  category: string;
  relatedTxId?: string;
  message: string;
  attachment?: Attachment;
};

type SupportContextValue = {
  tickets: Ticket[];
  loading: boolean;
  createTicket: (input: NewTicket) => Promise<string>;
  reply: (id: string, body: string, attachment?: Attachment) => Promise<void>;
  resolve: (id: string) => Promise<void>;
  reopen: (id: string) => Promise<void>;
  markRead: (id: string) => void;
};

const SupportContext = createContext<SupportContextValue | null>(null);

export function useSupport() {
  const ctx = useContext(SupportContext);
  if (!ctx) throw new Error("useSupport must be used inside <SupportProvider>");
  return ctx;
}

function upsert(list: Ticket[], ticket: Ticket) {
  const index = list.findIndex((item) => item.id === ticket.id);
  if (index === -1) return [ticket, ...list];
  const next = list.slice();
  next[index] = ticket;
  return next;
}

export function SupportProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchSupportTickets()
      .then((rows) => {
        if (!cancelled) setTickets(rows);
      })
      .catch(() => {
        if (!cancelled) setTickets([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const createTicket = useCallback(async (input: NewTicket) => {
    const ticket = await createSupportTicket({
      subject: input.subject,
      category: input.category,
      message: input.message,
      relatedRef: input.relatedTxId,
      attachment: input.attachment,
    });
    setTickets((list) => upsert(list, ticket));
    return ticket.id;
  }, []);

  const reply = useCallback(async (id: string, body: string, attachment?: Attachment) => {
    const ticket = await replySupportTicket(id, body, attachment);
    setTickets((list) => upsert(list, ticket));
  }, []);

  const resolve = useCallback(async (id: string) => {
    const ticket = await resolveSupportTicket(id);
    setTickets((list) => upsert(list, ticket));
  }, []);

  const reopen = useCallback(async (id: string) => {
    const ticket = await reopenSupportTicket(id);
    setTickets((list) => upsert(list, ticket));
  }, []);

  const markRead = useCallback((id: string) => {
    setTickets((list) => list.map((ticket) => (ticket.id === id ? { ...ticket, unread: false } : ticket)));
    void markSupportTicketRead(id).catch(() => undefined);
  }, []);

  return (
    <SupportContext.Provider value={{ tickets, loading, createTicket, reply, resolve, reopen, markRead }}>
      {children}
    </SupportContext.Provider>
  );
}
