import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ComponentProps, ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

interface MetricCardProps {
  label: string;
  value: string;
  caption?: string;
  icon: ComponentProps<typeof AppIcon>["name"];
  /** Accent colour for the icon (and the value when emphasised) */
  accent?: string;
  /** Larger, tinted treatment for the headline metric */
  emphasis?: boolean;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const MetricCard = ({
  label,
  value,
  caption,
  icon,
  accent,
  emphasis = false,
  footer,
  style,
}: MetricCardProps) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const tint = accent ?? colors.primary;

  return (
    <View
      style={[styles.card, emphasis && { backgroundColor: `${tint}1A` }, style]}
    >
      <View style={styles.top}>
        <View style={[styles.iconWrap, { backgroundColor: `${tint}22` }]}>
          <AppIcon name={icon} size={16} color={tint} strokeWidth={2.2} />
        </View>
        <AppText variant="caption" style={styles.label} numberOfLines={2}>
          {label}
        </AppText>
      </View>
      <AppText
        variant={emphasis ? "heading" : "subtitle"}
        style={emphasis ? { color: tint } : styles.value}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </AppText>
      {caption ? (
        <AppText variant="caption" style={styles.caption} numberOfLines={1}>
          {caption}
        </AppText>
      ) : null}
      {footer}
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      padding: Spacing.lg,
      gap: Spacing.xs,
      minHeight: 112,
    },
    top: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      marginBottom: Spacing.xs,
    },
    iconWrap: {
      width: 28,
      height: 28,
      borderRadius: Radius.full,
      alignItems: "center",
      justifyContent: "center",
    },
    label: { flex: 1, fontWeight: "500", color: colors.textSecondary },
    value: { color: colors.text },
    caption: { color: colors.textMuted },
  });

export default MetricCard;
