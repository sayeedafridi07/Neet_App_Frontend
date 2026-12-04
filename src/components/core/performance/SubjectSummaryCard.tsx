import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AnalyticsOverview, PerformanceLevel } from "@/types";
import { formatCount, formatPercent } from "@/utils/analytics";
import { StyleSheet, View } from "react-native";
import PerformanceBadge from "./PerformanceBadge";
import { answerColors, levelColor } from "./performanceColors";
import ProgressBar from "./ProgressBar";

type Colors = ReturnType<typeof useTheme>["colors"];

interface Props {
  summary: AnalyticsOverview;
  level: PerformanceLevel;
}

/** Subject headline: accuracy, answer split and completed attempts. */
const SubjectSummaryCard = ({ summary, level }: Props) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const palette = answerColors(colors);
  const rated = level !== "INSUFFICIENT_DATA" && level !== "NOT_STARTED";
  const accent = rated ? levelColor(level, colors) : colors.text;

  const stats = [
    { label: "Attempted", value: summary.questionsAttempted, color: undefined },
    {
      label: "Correct",
      value: summary.answers.correct,
      color: palette.correct,
    },
    { label: "Incorrect", value: summary.answers.wrong, color: palette.wrong },
    {
      label: "Skipped",
      value: summary.answers.skipped,
      color: colors.textMuted,
    },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.flex}>
          <AppText variant="caption" style={styles.secondary}>
            Subject accuracy
          </AppText>
          <AppText variant="display" style={{ color: accent }}>
            {formatPercent(summary.accuracy)}
          </AppText>
        </View>
        <PerformanceBadge level={level} />
      </View>

      <ProgressBar
        value={summary.accuracy}
        color={rated ? accent : colors.textMuted}
        height={8}
      />

      <View style={styles.stats}>
        {stats.map((s) => (
          <View key={s.label} style={styles.stat}>
            <View style={styles.statLabel}>
              {s.color && (
                <View style={[styles.dot, { backgroundColor: s.color }]} />
              )}
              <AppText variant="caption" style={styles.secondary}>
                {s.label}
              </AppText>
            </View>
            <AppText variant="bodyMedium" style={styles.text}>
              {formatCount(s.value)}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <AppText variant="small" style={styles.secondary}>
          Practice attempts completed
        </AppText>
        <AppText variant="smallBold" style={styles.text}>
          {formatCount(summary.attemptsCompleted)}
        </AppText>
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
      backgroundColor: colors.surface,
    },
    text: { color: colors.text },
    secondary: { color: colors.textSecondary },
    top: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.md },
    flex: { flex: 1 },
    stats: { flexDirection: "row", justifyContent: "space-between" },
    stat: { gap: Spacing.xxs },
    statLabel: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
    dot: { width: 6, height: 6, borderRadius: Radius.full },
    footer: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
  });

export default SubjectSummaryCard;
