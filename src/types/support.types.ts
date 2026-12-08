export const TICKET_CATEGORIES = [
  "TECHNICAL",
  "PAYMENT",
  "CONTENT",
  "ACCOUNT",
  "FEEDBACK",
  "OTHER",
] as const;

export type TicketCategory = (typeof TICKET_CATEGORIES)[number];
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export interface CreateTicketPayload {
  category: TicketCategory;
  message: string;
}

export interface SupportTicket {
  id: string;
  category: TicketCategory;
  message: string;
  status: TicketStatus;
  adminReply?: string | null;
  createdAt: string;
  updatedAt?: string;
}
