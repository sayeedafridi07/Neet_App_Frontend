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

/** Subject headline: accuracy, attempts and score. */
const SubjectSummaryCard = ({ summary, level }: Props) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const rated = level !== "INSUFFICIENT_DATA" && level !== "NOT_STARTED";
  const accent = rated ? levelColor(level, colors) : colors.text;

  const palette = answerColors(colors);
  const breakdown = [
    {
      label: "Attempted",
      value: summary.attemptedQuestions,
      color: undefined as string | undefined,
    },
    { label: "Correct", value: summary.correctAnswers, color: palette.correct },
    { label: "Incorrect", value: summary.wrongAnswers, color: palette.wrong },
    {
      label: "Skipped",
      value: summary.skippedAnswers,
      color: colors.textMuted,
    },
  ];

  const footer = [
    { label: "Total Practice", value: summary.completedAttempts },
    { label: "Total score", value: summary.totalScore },
  ];

  return (
    <View style={styles.card}>
      <View>
        <View style={styles.top}>
          <AppText variant="cardTitle" style={[styles.flex, styles.text]}>
            Subject accuracy
          </AppText>
          <PerformanceBadge level={level} />
        </View>
        <AppText variant="display" style={{ color: accent }}>
          {formatPercent(summary.accuracy)}
        </AppText>
      </View>

      <ProgressBar
        value={summary.accuracy}
        color={rated ? accent : colors.textMuted}
        height={8}
      />

      <View style={styles.stats}>
        {breakdown.map((b) => (
          <View key={b.label} style={styles.stat}>
            <View style={styles.statLabel}>
              {b.color && (
                <View style={[styles.dot, { backgroundColor: b.color }]} />
              )}
              <AppText variant="caption" style={styles.secondary}>
                {b.label}
              </AppText>
            </View>
            <AppText variant="bodyMedium" style={styles.text}>
              {formatCount(b.value)}
            </AppText>
          </View>
        ))}
      </View>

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
    stats: { flexDirection: "row", justifyContent: "space-between" },
    stat: { gap: Spacing.xxs },
    statLabel: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
    dot: { width: 6, height: 6, borderRadius: Radius.full },
    footer: {
      gap: Spacing.sm,
      paddingTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    footerRow: { flexDirection: "row", justifyContent: "space-between" },
  });

export default SubjectSummaryCard;
