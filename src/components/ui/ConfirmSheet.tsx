import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ComponentProps, ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

type ConfirmSheetProps = {
  visible: boolean;
  icon: ComponentProps<typeof AppIcon>["name"];
  /** Colour of the icon and its tinted circle. Defaults to primary. */
  tone?: "primary" | "error" | "warning";
  title: string;
  message?: string;
  /** Extra content between the message and the buttons. */
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: ComponentProps<typeof AppButton>["variant"];
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Bottom-sheet confirmation, styled like LogoutConfirmSheet. */
export const ConfirmSheet = ({
  visible,
  icon,
  tone = "primary",
  title,
  message,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmVariant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmSheetProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);
  const accent = colors[tone];

  const close = () => {
    if (!loading) onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={close}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View
          style={[styles.sheet, { paddingBottom: Spacing.lg + insets.bottom }]}
        >
          <View style={styles.handle} />

          <View style={[styles.iconWrap, { backgroundColor: `${accent}1A` }]}>
            <AppIcon name={icon} size={28} color={accent} />
          </View>

          <AppText variant="subtitle" style={styles.title}>
            {title}
          </AppText>
          {message ? (
            <AppText variant="small" style={styles.message}>
              {message}
            </AppText>
          ) : null}

          {children}

          <View style={styles.actions}>
            <AppButton
              variant={confirmVariant}
              size="large"
              loading={loading}
              onPress={onConfirm}
            >
              {confirmLabel}
            </AppButton>
            <AppButton
              variant="secondary"
              size="large"
              disabled={loading}
              onPress={close}
            >
              {cancelLabel}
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
