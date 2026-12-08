import type { TicketCategory, TicketStatus } from "@/types";

export const CATEGORY_LABELS: Record<TicketCategory, string> = {
  TECHNICAL: "Technical",
  PAYMENT: "Payment",
  CONTENT: "Content",
  ACCOUNT: "Account",
  FEEDBACK: "Feedback",
  OTHER: "Other",
};

export const CATEGORY_OPTIONS = (
  Object.keys(CATEGORY_LABELS) as TicketCategory[]
).map((value) => ({ label: CATEGORY_LABELS[value], value }));

export const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In progress",
  RESOLVED: "Resolved",
};
