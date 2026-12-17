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

export type ProfileImageFile = { uri: string; name: string; type: string };

export type UpdateProfileBody = RegisterBody & {
  image?: ProfileImageFile;
  removeProfileImage?: boolean;
};

// Update profile details and/or photo (multipart, photo sent as "image")
export const updateMeWithImage = async ({
  image,
  removeProfileImage,
  ...fields
}: UpdateProfileBody): Promise<ApiResponse<AuthUser>> => {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) form.append(key, String(value));
  });
  if (image) form.append("image", image as unknown as Blob);
  if (removeProfileImage) form.append("removeProfileImage", "true");

  const { data } = await apiConnector({
    method: "PATCH",
    url: ME_API,
    bodyData: form,
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};
