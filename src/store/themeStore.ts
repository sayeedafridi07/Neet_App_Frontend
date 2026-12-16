import { Appearance } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { zustandStorage } from "../config/storage";

export type ThemePreference = "light" | "dark" | "system";

interface ThemeState {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

/**
 * Overrides the app's color scheme, so useColorScheme(), StatusBar "auto"
 * and native UI all follow the user's choice. "system" follows the device.
 */
const applyPreference = (preference: ThemePreference) =>
  Appearance.setColorScheme(
    preference === "system" ? "unspecified" : preference,
  );

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: "system",
      setPreference: (preference) => {
        applyPreference(preference);
        set({ preference });
      },
    }),
    {
      name: "theme-storage",
      storage: createJSONStorage(() => zustandStorage),
      onRehydrateStorage: () => (state) => {
        if (state) applyPreference(state.preference);
      },
    },
  ),
);
