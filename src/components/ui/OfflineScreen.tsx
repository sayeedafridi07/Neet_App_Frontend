import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { WIDE_LOGOS } from "@/constants/logos";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import NetInfo, { useNetInfo } from "@react-native-community/netinfo";
import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Full-screen overlay shown while the device has no internet connection.
 * Renders nothing when online (or while the connection state is still unknown).
 */
export function OfflineScreen() {
  const { theme, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);
  const { isConnected, isInternetReachable } = useNetInfo();
  const [checking, setChecking] = useState(false);

  const isOffline = isConnected === false || isInternetReachable === false;
  if (!isOffline) return null;

  const retry = async () => {
    setChecking(true);
    try {
      await NetInfo.refresh();
    } finally {
      setChecking(false);
    }
  };

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.container,
        {
          paddingTop: insets.top + Spacing.lg,
          paddingBottom: insets.bottom,
        },
      ]}
      accessibilityViewIsModal
    >
      <Image
        source={WIDE_LOGOS[theme]}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="Gemi"
      />

      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <AppIcon name="WifiOff" size={48} color={colors.textSecondary} />
        </View>
        <AppText variant="title" style={styles.title}>
          No internet connection
        </AppText>
        <AppText variant="small" style={styles.description}>
          Please check your Wi-Fi or mobile data and try again.
        </AppText>
      </View>

      <View style={styles.footer}>
        <AppButton size="large" loading={checking} onPress={retry}>
          Try again
        </AppButton>
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.background,
      zIndex: 1000,
    },
    logo: {
      alignSelf: "center",
      width: "50%",
      aspectRatio: 2172 / 724,
    },
    content: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: Spacing.xxl,
      gap: Spacing.md,
    },
    iconWrap: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.sm,
    },
    title: {
      textAlign: "center",
      color: colors.text,
    },
    description: {
      textAlign: "center",
      color: colors.textSecondary,
    },
    footer: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
    },
  });
