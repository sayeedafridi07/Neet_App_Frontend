import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ComponentProps } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

type IconName = ComponentProps<typeof AppIcon>["name"];

interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Friendly centred message with an optional CTA (empty / error states). */
export const EmptyState = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  style,
}: EmptyStateProps) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={[styles.empty, style]}>
      <View style={styles.emptyIcon}>
        <AppIcon name={icon} size={28} color={colors.primary} />
      </View>
      <AppText variant="cardTitle" style={[styles.center, styles.text]}>
        {title}
      </AppText>
      <AppText variant="small" style={[styles.center, styles.secondary]}>
        {message}
      </AppText>
      {actionLabel && onAction && (
        <AppButton onPress={onAction} style={styles.action}>
          {actionLabel}
        </AppButton>
      )}
      {secondaryLabel && onSecondary && (
        <AppButton variant="danger" onPress={onSecondary} style={styles.action}>
          {secondaryLabel}
        </AppButton>
      )}
    </View>
  );
};

/** Compact inline error for a single section, used when other sections loaded. */
export const InlineError = ({
  message,
  onRetry,
  style,
}: {
  message: string;
  onRetry: () => void;
  style?: StyleProp<ViewStyle>;
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={[styles.inline, style]}>
      <AppIcon name="CloudAlert" size={20} color={colors.textSecondary} />
      <AppText variant="small" style={[styles.flex, styles.secondary]}>
        {message}
      </AppText>
      <AppButton
        variant="secondary"
        size="small"
        onPress={onRetry}
        style={styles.retry}
      >
        Retry
      </AppButton>
    </View>
  );
};

/** Low-key hint banner, e.g. for insufficient data. */
export const InfoBanner = ({
  icon = "Info",
  message,
  style,
}: {
  icon?: IconName;
  message: string;
  style?: StyleProp<ViewStyle>;
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={[styles.info, style]}>
      <AppIcon name={icon} size={18} color={colors.warning} />
      <AppText variant="small" style={[styles.flex, styles.text]}>
        {message}
      </AppText>
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    empty: {
      alignItems: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.xxxl,
      paddingHorizontal: Spacing.xl,
      borderRadius: Radius.xl,
      backgroundColor: colors.surface,
    },
    emptyIcon: {
      width: 64,
      height: 64,
      borderRadius: Radius.full,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.sm,
      backgroundColor: `${colors.primary}1F`,
    },
    center: { textAlign: "center" },
    action: { marginTop: Spacing.md, alignSelf: "stretch" },
    inline: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      backgroundColor: colors.surface,
    },
    info: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      padding: Spacing.md,
      borderRadius: Radius.md,
      backgroundColor: `${colors.warning}1F`,
    },
    flex: { flex: 1 },
    text: { color: colors.text },
    secondary: { color: colors.textSecondary },
    retry: { backgroundColor: colors.background },
  });
