import type { ApiResponse, AuthUser, RegisterBody } from "@/types";
import { apiConnector } from "./apiConnector";
import { userEndpoints } from "./apis";

const { ME_API } = userEndpoints;

// Current user (includes premium status)
export const getMe = async (): Promise<ApiResponse<AuthUser>> => {
  const { data } = await apiConnector({ method: "GET", url: ME_API });
  return data;
};

// Update profile details; returns the updated user
export const updateMe = async (
  body: RegisterBody,
): Promise<ApiResponse<AuthUser>> => {
  const { data } = await apiConnector({
    method: "PATCH",
    url: ME_API,
    bodyData: body,
  });
  return data;
};
