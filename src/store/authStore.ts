import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { AuthUser as User } from "@/types";
import { zustandStorage } from "../config/storage";

// Tokens live in the Keychain / Keystore; the user profile stays in MMKV.
const ACCESS_KEY = "auth.accessToken";
const REFRESH_KEY = "auth.refreshToken";

const writeSecure = (key: string, value: string | null) => {
  if (value) SecureStore.setItem(key, value);
  else SecureStore.deleteItemAsync(key).catch(() => {});
};

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;

  setTokens: (accessToken: string | null, refreshToken: string | null) => void;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: SecureStore.getItem(ACCESS_KEY),
      refreshToken: SecureStore.getItem(REFRESH_KEY),
      user: null,

      setTokens: (token, refreshToken) => {
        writeSecure(ACCESS_KEY, token);
        writeSecure(REFRESH_KEY, refreshToken);
        set({ token, refreshToken });
      },

      setUser: (user) => set({ user }),

      logout: () => {
        writeSecure(ACCESS_KEY, null);
        writeSecure(REFRESH_KEY, null);
        set({ token: null, refreshToken: null, user: null });
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
