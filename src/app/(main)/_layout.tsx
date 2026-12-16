import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNotificationPermission } from "@/hooks/useNotificationPermission";
import { useTheme } from "@/theme/use-theme";
import { Stack } from "expo-router";

const AuthLayout = () => {
  const { colors } = useTheme();
  // Only mounted when authenticated: keep user / premium status fresh.
  useCurrentUser();
  useNotificationPermission();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen name="(drawer)" />
      <Stack.Screen
        name="audio-player"
        options={{
          animation: "slide_from_bottom",
          gestureDirection: "vertical",
          fullScreenGestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="subscription"
        options={{ presentation: "modal", animation: "slide_from_bottom" }}
      />
      {/* No swipe-back mid-exam; the screen asks before leaving. */}
      <Stack.Screen
        name="quiz/attempt/[id]"
        options={{ gestureEnabled: false }}
      />
    </Stack>
  );
};

export default AuthLayout;
