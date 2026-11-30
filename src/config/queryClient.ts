import { MutationCache, QueryClient } from "@tanstack/react-query";

import { showToast } from "@/utils/toast";

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error: any) => {
      // apiConnector throws error.response (has status/data) or a raw AxiosError (network/timeout)
      const status = error?.status ?? error?.response?.status;
      const message =
        error?.data?.message ??
        error?.response?.data?.message ??
        (error?.code === "ECONNABORTED"
          ? "Request timed out. Please try again."
          : error?.message === "Network Error"
            ? "Unable to reach server. Check your connection."
            : "Something went wrong. Please try again.");

      showToast({
        type: "error",
        message: status ? `${status}: ${message}` : message,
      });
    },
  }),

  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes

      retry: 2,

      refetchOnReconnect: true,
    },

    mutations: {
      retry: 0,
    },
  },
});
