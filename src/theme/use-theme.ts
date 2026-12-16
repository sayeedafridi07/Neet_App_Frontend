import { useThemeStore } from "@/store/themeStore";
import { Colors } from "@/theme";
import { useColorScheme } from "react-native";

export function useTheme() {
  // Reflects the user's preference: themeStore overrides it via Appearance.
  const scheme = useColorScheme();
  const theme: "light" | "dark" = scheme === "dark" ? "dark" : "light";
  const setPreference = useThemeStore((s) => s.setPreference);

  const colors = Colors[theme];

  const toggleTheme = () => setPreference(theme === "dark" ? "light" : "dark");

  return { theme, colors, toggleTheme };
}
