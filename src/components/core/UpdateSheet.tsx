import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { useOtaUpdate } from "@/hooks/useOtaUpdate";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

// Shown once an OTA update has been downloaded; asks the user to restart to apply it.
export const UpdateSheet = () => {
  const { visible, restarting, restart, postpone } = useOtaUpdate();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={postpone}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={postpone} />
        <View
          style={[styles.sheet, { paddingBottom: Spacing.lg + insets.bottom }]}
        >
          <View style={styles.handle} />

          <View style={styles.iconWrap}>
            <AppIcon name="RefreshCw" size={28} color={colors.primary} />
          </View>

          <AppText variant="subtitle" style={styles.title}>
            Update available
          </AppText>
          <AppText variant="small" style={styles.message}>
            A new version of the app is ready. Restart now to get the latest
            improvements and fixes.
          </AppText>

          <View style={styles.actions}>
            <AppButton size="large" loading={restarting} onPress={restart}>
              Restart now
            </AppButton>
            <AppButton
              size="large"
              variant="ghost"
              disabled={restarting}
              onPress={postpone}
            >
              Later
            </AppButton>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: colors.overlay,
    },
    sheet: {
      backgroundColor: colors.background,
      borderTopLeftRadius: Radius.lg,
      borderTopRightRadius: Radius.lg,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
      alignItems: "center",
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: Radius.full,
      backgroundColor: colors.border,
      marginBottom: Spacing.xl,
    },
    iconWrap: {
      width: 64,
      height: 64,
      borderRadius: Radius.full,
      backgroundColor: colors.primary + "1A",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.lg,
    },
    title: { color: colors.text, textAlign: "center" },
    message: {
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: Spacing.xs,
      paddingHorizontal: Spacing.md,
    },
    actions: {
      alignSelf: "stretch",
      gap: Spacing.sm,
      marginTop: Spacing.xl,
    },
  });
