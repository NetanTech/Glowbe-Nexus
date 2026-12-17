import { apiFetch } from "@/src/lib/auth-api";
import type { Attachment, Ticket } from "@/src/app/(DASHBOARD)/support/components/support-data";

export async function fetchSupportTickets() {
  const payload = await apiFetch<{ tickets: Ticket[] }>("/api/support/tickets");
  return payload.data?.tickets ?? [];
}

export async function createSupportTicket(input: {
  subject: string;
  category: string;
  message: string;
  relatedRef?: string;
  attachment?: Attachment;
}) {
  const payload = await apiFetch<{ ticket: Ticket }>("/api/support/tickets", {
    method: "POST",
    body: {
      subject: input.subject,
      category: input.category,
      message: input.message,
      relatedRef: input.relatedRef,
      attachmentName: input.attachment?.name,
      attachmentSize: input.attachment?.size,
    },
  });
  if (!payload.data?.ticket) throw new Error(payload.message || "Could not open the ticket");
  return payload.data.ticket;
}

export async function replySupportTicket(id: string, body: string, attachment?: Attachment) {
  const payload = await apiFetch<{ ticket: Ticket }>(`/api/support/tickets/${encodeURIComponent(id)}/reply`, {
    method: "POST",
    body: { body, attachmentName: attachment?.name, attachmentSize: attachment?.size },
  });
  if (!payload.data?.ticket) throw new Error(payload.message || "Could not send the reply");
  return payload.data.ticket;
}

export async function resolveSupportTicket(id: string) {
  const payload = await apiFetch<{ ticket: Ticket }>(`/api/support/tickets/${encodeURIComponent(id)}/resolve`, {
    method: "POST",
    body: {},
  });
  if (!payload.data?.ticket) throw new Error(payload.message || "Could not resolve the ticket");
  return payload.data.ticket;
}

export async function reopenSupportTicket(id: string) {
  const payload = await apiFetch<{ ticket: Ticket }>(`/api/support/tickets/${encodeURIComponent(id)}/reopen`, {
    method: "POST",
    body: {},
  });
  if (!payload.data?.ticket) throw new Error(payload.message || "Could not reopen the ticket");
  return payload.data.ticket;
}

export async function markSupportTicketRead(id: string) {
  const payload = await apiFetch<{ ticket: Ticket }>(`/api/support/tickets/${encodeURIComponent(id)}/read`, {
    method: "POST",
    body: {},
  });
  return payload.data?.ticket;
}
