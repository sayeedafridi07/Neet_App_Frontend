import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const STEPS = [
  "Open your phone's Settings app",
  "Go to Display (or Accessibility)",
  "Tap Font size and style (or Font size)",
  "Drag the slider to choose your preferred size",
  "Come back to the app — text updates automatically",
];

type Props = { visible: boolean; onClose: () => void };

export const FontSizeInfoSheet = ({ visible, onClose }: Props) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[styles.sheet, { paddingBottom: Spacing.lg + insets.bottom }]}
        >
          <View style={styles.handle} />

          <View style={styles.iconWrap}>
            <AppIcon name="ALargeSmall" size={28} color={colors.primary} />
          </View>

          <AppText variant="subtitle" style={styles.title}>
            Adjust font size
          </AppText>
          <AppText variant="small" style={styles.message}>
            This app follows your phone's font size. To change it, follow these
            steps in your Android settings:
          </AppText>

          <View style={styles.steps}>
            {STEPS.map((step, i) => (
              <View key={step} style={styles.step}>
                <View style={styles.stepNum}>
                  <AppText variant="caption" style={styles.stepNumText}>
                    {i + 1}
                  </AppText>
                </View>
                <AppText variant="small" style={styles.stepText}>
                  {step}
                </AppText>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <AppButton size="large" onPress={onClose}>
              Got it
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
    steps: {
      alignSelf: "stretch",
      gap: Spacing.md,
      marginTop: Spacing.xl,
    },
    step: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    stepNum: {
      width: 24,
      height: 24,
      borderRadius: Radius.full,
      backgroundColor: colors.primary + "1A",
      alignItems: "center",
      justifyContent: "center",
    },
    stepNumText: { color: colors.primary },
    stepText: { flex: 1, color: colors.text },
    actions: { alignSelf: "stretch", marginTop: Spacing.xl },
  });
