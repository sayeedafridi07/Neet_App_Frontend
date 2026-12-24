import type { AxiosRequestConfig, Method } from "axios";
import axios, { isAxiosError } from "axios";
import { getUniqueId } from "react-native-device-info";

import { currentApp } from "@/config/currentApp";
import { queryClient } from "@/config/queryClient";
import { useAuthStore } from "@/store/authStore";

const ENABLE_API_LOGS = true;

const axiosInstance = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
});

interface ApiConnectorConfig {
  method: Method;
  url: string;
  bodyData?: unknown;
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  requiresAuth?: boolean;
}

export const apiConnector = async ({
  method,
  url,
  bodyData,
  headers = {},
  params = {},
  requiresAuth = true,
}: ApiConnectorConfig) => {
  const token = useAuthStore.getState().token;

  const requestHeaders: Record<string, string> = {
    "x-app": currentApp.slug,
    "x-device-id": await getUniqueId(),
    ...headers,
  };

  if (requiresAuth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  if (ENABLE_API_LOGS) {
    console.log("====================================");
    console.log("API CALL:", {
      method,
      url,
      bodyData,
      headers: requestHeaders,
      params,
    });
    console.log("====================================");
  }

  try {
    const config: AxiosRequestConfig = {
      method,
      url,
      data: bodyData,
      headers: requestHeaders,
      params,
    };

    const response = await axiosInstance(config);

    if (ENABLE_API_LOGS) {
      console.log("====================================");
      console.log("API RESPONSE:", response.data);
      console.log("====================================");
    }

    return response;
  } catch (error) {
    if (isAxiosError(error)) {
      if (ENABLE_API_LOGS) {
        console.log("====================================");
        console.log("API ERROR:", error.response?.data ?? error);
        console.log("====================================");
      }

      // Token rejected/expired: drop the session; Stack.Protected redirects to (auth)
      if (
        error.response?.status === 401 &&
        requiresAuth &&
        useAuthStore.getState().token
      ) {
        useAuthStore.getState().logout();
        queryClient.clear();
      }

      throw error.response || error;
    }

    throw error;
  }
};
