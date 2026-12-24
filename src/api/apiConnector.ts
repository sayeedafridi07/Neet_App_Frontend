import type { AxiosRequestConfig, Method } from "axios";
import axios, { isAxiosError } from "axios";
import { getUniqueId } from "react-native-device-info";

import { authEndpoints } from "@/api/apis";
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

// Drop the session; Stack.Protected then redirects to (auth).
const endSession = () => {
  useAuthStore.getState().logout();
  queryClient.clear();
};

// Single in-flight refresh shared by every request that hits a 401.
let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = (): Promise<string | null> => {
  refreshPromise ??= (async () => {
    const { refreshToken, setTokens } = useAuthStore.getState();
    if (!refreshToken) {
      endSession();
      return null;
    }
    try {
      const { data } = await axiosInstance.post(
        authEndpoints.REFRESH_TOKEN_API,
        { refreshToken },
        {
          headers: {
            "x-app": currentApp.slug,
            "x-device-id": await getUniqueId(),
          },
        },
      );
      const tokens = data?.data ?? data;
      if (!tokens?.accessToken || !tokens?.refreshToken) {
        throw new Error("Invalid refresh response");
      }
      setTokens(tokens.accessToken, tokens.refreshToken);
      return tokens.accessToken as string;
    } catch (error) {
      // Refresh token expired, reused, revoked or bound to another device.
      // Network errors keep the session so the user isn't logged out offline.
      if (!isAxiosError(error) || error.response) endSession();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
};

export const apiConnector = async ({
  method,
  url,
  bodyData,
  headers = {},
  params = {},
  requiresAuth = true,
}: ApiConnectorConfig) => {
  const requestHeaders: Record<string, string> = {
    "x-app": currentApp.slug,
    "x-device-id": await getUniqueId(),
    ...headers,
  };

  const send = (token: string | null) => {
    if (requiresAuth && token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
    const config: AxiosRequestConfig = {
      method,
      url,
      data: bodyData,
      headers: requestHeaders,
      params,
    };
    if (ENABLE_API_LOGS) {
      console.log("====================================");
      console.log("API CALL:", { method, url, bodyData, headers: requestHeaders, params });
      console.log("====================================");
    }
    return axiosInstance(config);
  };

  try {
    let response;
    try {
      response = await send(useAuthStore.getState().token);
    } catch (error) {
      const sentToken = requestHeaders.Authorization;
      if (
        !requiresAuth ||
        !isAxiosError(error) ||
        error.response?.status !== 401 ||
        url === authEndpoints.REFRESH_TOKEN_API ||
        !useAuthStore.getState().refreshToken
      ) {
        throw error;
      }
      // Another request may have refreshed already while this one was in flight.
      const current = useAuthStore.getState().token;
      const newToken =
        current && `Bearer ${current}` !== sentToken
          ? current
          : await refreshAccessToken();
      if (!newToken) throw error;
      response = await send(newToken);
    }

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

      // Still 401 after the retry (or no refresh token): session is unusable.
      if (
        error.response?.status === 401 &&
        requiresAuth &&
        useAuthStore.getState().token
      ) {
        endSession();
      }

      throw error.response || error;
    }

    throw error;
  }
};
