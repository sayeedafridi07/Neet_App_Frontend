import { TICKET_CATEGORIES } from "@/types";
import { z } from "zod";

export const MIN_MESSAGE_LENGTH = 10;
export const MAX_MESSAGE_LENGTH = 2000;

export const supportTicketSchema = z.object({
  category: z.enum(TICKET_CATEGORIES),
  message: z
    .string()
    .trim()
    .min(MIN_MESSAGE_LENGTH, {
      error: `Please write at least ${MIN_MESSAGE_LENGTH} characters.`,
    })
    .max(MAX_MESSAGE_LENGTH, {
      error: `Message can't exceed ${MAX_MESSAGE_LENGTH} characters.`,
    }),
});
