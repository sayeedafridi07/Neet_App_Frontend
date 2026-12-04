import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { PerformanceLevel } from "@/types";
import { PERFORMANCE_LABELS } from "@/utils/analytics";
import { StyleSheet, View } from "react-native";
import { levelColor } from "./performanceColors";

type Colors = ReturnType<typeof useTheme>["colors"];

/** Small tinted pill: Strong / Average / Needs Improvement / … */
const PerformanceBadge = ({ level }: { level: PerformanceLevel }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const color = levelColor(level, colors);
  const neutral = level === "INSUFFICIENT_DATA" || level === "NOT_STARTED";

  return (
    <View
      style={[
        styles.badge,
        neutral ? styles.neutralBadge : { backgroundColor: `${color}1F` },
      ]}
    >
      {!neutral && <View style={[styles.dot, { backgroundColor: color }]} />}
      <AppText
        variant="caption"
        style={[styles.label, neutral ? styles.neutralLabel : { color }]}
        numberOfLines={1}
      >
        {PERFORMANCE_LABELS[level]}
      </AppText>
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xxs,
      borderRadius: Radius.full,
      alignSelf: "flex-start",
    },
    dot: { width: 6, height: 6, borderRadius: Radius.full },
    label: { fontWeight: "600" },
    neutralBadge: { backgroundColor: colors.border },
    neutralLabel: { color: colors.textSecondary },
  });

export default PerformanceBadge;
