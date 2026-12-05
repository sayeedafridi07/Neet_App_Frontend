import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AnalyticsOverview } from "@/types";
import {
  classifyPerformance,
  formatCount,
  formatPercent,
} from "@/utils/analytics";
import { StyleSheet, View } from "react-native";
import PerformanceBadge from "./PerformanceBadge";
import { levelColor } from "./performanceColors";
import ProgressBar from "./ProgressBar";

type Colors = ReturnType<typeof useTheme>["colors"];

/** Overall headline: accuracy, answer split, attempts and score. */
const PerformanceSummaryGrid = ({
  overview,
}: {
  overview: AnalyticsOverview;
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const level = classifyPerformance(overview);
  const rated = level !== "INSUFFICIENT_DATA" && level !== "NOT_STARTED";
  const accent = rated ? levelColor(level, colors) : colors.text;

  const footer = [
    { label: "Total Practice", value: overview.completedAttempts },
    { label: "Total score", value: overview.totalScore },
  ];

  return (
    <View style={styles.card}>
      <View>
        <View style={styles.top}>
          <AppText variant="cardTitle" style={[styles.flex, styles.text]}>
            Overall accuracy
          </AppText>
          <PerformanceBadge level={level} />
        </View>
        <AppText variant="display" style={{ color: accent }}>
          {formatPercent(overview.accuracy)}
        </AppText>
      </View>

      <ProgressBar
        value={overview.accuracy}
        color={rated ? accent : colors.textMuted}
        height={8}
      />

      <View style={styles.footer}>
        {footer.map((f) => (
          <View key={f.label} style={styles.footerRow}>
            <AppText variant="small" style={styles.secondary}>
              {f.label}
            </AppText>
            <AppText variant="smallBold" style={styles.text}>
              {formatCount(f.value)}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      borderRadius: Radius.lg,
      padding: Spacing.lg,
      gap: Spacing.md,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    text: { color: colors.text },
    secondary: { color: colors.textSecondary },
    top: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    flex: { flex: 1 },
    footer: {
      gap: Spacing.sm,
      paddingTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    footerRow: { flexDirection: "row", justifyContent: "space-between" },
  });

export default PerformanceSummaryGrid;
