import { toastConfig } from "@/components/ui/AppToast";
import { UpdateSheet } from "@/components/core/UpdateSheet";
import { OfflineScreen } from "@/components/ui/OfflineScreen";
import { queryClient } from "@/config/queryClient";
import { useAppState } from "@/hooks/useAppState";
import { useNotificationHandlers } from "@/hooks/useNotificationHandlers";
import { useOnlineManager } from "@/hooks/useOnlineManager";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/theme/use-theme";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import Toast from "react-native-toast-message";

const InitialLayout = () => {
  // usePreventScreenCapture();
  useAppState();
  useOnlineManager();
  useNotificationHandlers();
  const { colors } = useTheme();
  const { token, user } = useAuthStore((state) => state);
  const isAuthenticated = !!token && !!user?.profileComplete;
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(main)" />
        </Stack.Protected>

        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>

      <OfflineScreen />
      <UpdateSheet />

      {/* On iOS, native modals cover the root view; FullWindowOverlay keeps toasts on top */}
      {Platform.OS === "ios" ? (
        <FullWindowOverlay>
          <Toast config={toastConfig} />
        </FullWindowOverlay>
      ) : (
        <Toast config={toastConfig} />
      )}
    </>
  );
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <InitialLayout />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
