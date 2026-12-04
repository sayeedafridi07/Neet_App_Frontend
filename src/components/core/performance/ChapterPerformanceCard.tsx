import { AppText } from "@/components/ui/AppText";
import type { ChapterPerformanceItem } from "@/hooks/usePerformanceAnalytics";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import {
  formatCount,
  formatPercent,
  PERFORMANCE_THRESHOLDS,
} from "@/utils/analytics";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import PerformanceBadge from "./PerformanceBadge";
import { levelColor } from "./performanceColors";
import ProgressBar from "./ProgressBar";

type Colors = ReturnType<typeof useTheme>["colors"];

interface Props {
  item: ChapterPerformanceItem;
  /** Colour for the coverage bar (subject colour) */
  coverageColor: string;
}

/**
 * Accuracy and question coverage are separate bars: accuracy is how well you
 * answer, coverage is how much of the question bank you've seen.
 */
const ChapterPerformanceCard = ({ item, coverageColor }: Props) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const notStarted = item.level === "NOT_STARTED";
  const insufficient = item.level === "INSUFFICIENT_DATA";
  const accuracyColor =
    insufficient || notStarted
      ? colors.textMuted
      : levelColor(item.level, colors);

  return (
    <View style={[styles.card, notStarted && styles.muted]}>
      <View style={styles.titleRow}>
        <AppText
          variant="bodyMedium"
          style={[styles.flex, styles.text]}
          numberOfLines={2}
        >
          {item.chapter.name}
        </AppText>
        <PerformanceBadge level={item.level} />
      </View>

      {notStarted ? (
        <AppText variant="small" style={styles.secondary}>
          Not started yet · {formatCount(item.totalQuestions)} questions in{" "}
          {item.totalSets} sets
        </AppText>
      ) : (
        <View style={styles.metrics}>
          <View style={styles.metric}>
            <View style={styles.metricHead}>
              <AppText variant="caption" style={styles.secondary}>
                Accuracy
              </AppText>
              <AppText variant="smallBold" style={styles.text}>
                {formatPercent(item.accuracy)}
              </AppText>
            </View>
            <ProgressBar value={item.accuracy} color={accuracyColor} />
          </View>
          <View style={styles.metric}>
            <View style={styles.metricHead}>
              <AppText variant="caption" style={styles.secondary}>
                Coverage
              </AppText>
              <AppText variant="smallBold" style={styles.text}>
                {formatPercent(item.coverage)}
              </AppText>
            </View>
            <ProgressBar value={item.coverage} color={coverageColor} />
          </View>
        </View>
      )}

      {!notStarted && (
        <View style={styles.footer}>
          <AppText variant="caption" style={styles.secondary}>
            {formatCount(item.uniqueQuestionsAnswered)} /{" "}
            {formatCount(item.totalQuestions)} questions
          </AppText>
          <View style={styles.sep} />
          <AppText variant="caption" style={styles.secondary}>
            {item.setsCompleted} / {item.totalSets} sets
          </AppText>
          {insufficient && (
            <>
              <View style={styles.sep} />
              <AppText variant="caption" style={styles.mutedText}>
                Answer {PERFORMANCE_THRESHOLDS.minAnswered}+ to rate
              </AppText>
            </>
          )}
        </View>
      )}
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
    mutedText: { color: colors.textMuted },
    muted: { opacity: 0.85 },
    titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: Spacing.sm,
    },
    flex: { flex: 1 },
    metrics: { flexDirection: "row", gap: Spacing.lg },
    metric: { flex: 1, gap: Spacing.xs },
    metricHead: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: Spacing.sm,
    },
    sep: {
      width: 3,
      height: 3,
      borderRadius: Radius.full,
      backgroundColor: colors.textMuted,
    },
  });

export default memo(ChapterPerformanceCard);
