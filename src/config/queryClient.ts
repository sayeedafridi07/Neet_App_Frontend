import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { showToast } from "@/utils/toast";

// apiConnector throws error.response (has status/data) or a raw AxiosError (network/timeout)
const toastApiError = (error: any) => {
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
};

export const queryClient = new QueryClient({
  // Fires once per failed query (after retries), for every useQuery in the app
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.meta?.silent) return;
      toastApiError(error);
    },
  }),

  mutationCache: new MutationCache({
    onError: (error, _vars, _ctx, mutation) => {
      if (mutation.meta?.silent) return;
      toastApiError(error);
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
