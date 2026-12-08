import type { ApiResponse, CreateTicketPayload, SupportTicket } from "@/types";
import { apiConnector } from "./apiConnector";
import { supportEndpoints } from "./apis";

const { CREATE_TICKET_API, MY_TICKETS_API } = supportEndpoints;

export const myTicketsQueryKey = ["support-tickets", "me"] as const;

export const createSupportTicket = async (
  payload: CreateTicketPayload,
): Promise<ApiResponse<SupportTicket>> => {
  const { data } = await apiConnector({
    method: "POST",
    url: CREATE_TICKET_API,
    bodyData: payload,
  });

  return data;
};

export const getMyTickets = async (): Promise<ApiResponse<SupportTicket[]>> => {
  const { data } = await apiConnector({
    method: "GET",
    url: MY_TICKETS_API,
  });

  return data;
};
