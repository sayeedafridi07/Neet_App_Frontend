import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AnalyticsOverview } from "@/types";
import { formatCount, formatPercent } from "@/utils/analytics";
import { StyleSheet, View } from "react-native";
import MetricCard from "./MetricCard";
import ProgressBar from "./ProgressBar";

/** 2×2 grid; accuracy gets the tinted, larger treatment. */
const PerformanceSummaryGrid = ({
  overview,
}: {
  overview: AnalyticsOverview;
}) => {
  const { colors } = useTheme();
  const { answers } = overview;

  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        <MetricCard
          emphasis
          icon="Target"
          label="Overall accuracy"
          value={formatPercent(overview?.accuracy)}
          caption={`${formatCount(answers.correct)} of ${formatCount(overview.questionsAttempted)} correct`}
          footer={
            <ProgressBar
              value={overview.accuracy}
              color={colors.primary}
              style={styles.bar}
            />
          }
        />
        <MetricCard
          icon="ListChecks"
          label="Questions attempted"
          value={formatCount(overview.questionsAttempted)}
          caption={
            answers.skipped > 0
              ? `${formatCount(answers.skipped)} skipped`
              : undefined
          }
          accent={colors.textSecondary}
        />
      </View>
      <View style={styles.row}>
        <MetricCard
          icon="Layers"
          label="Practice sets completed"
          value={formatCount(overview.setsCompleted)}
          caption={
            overview.attemptsCompleted !== overview.setsCompleted
              ? `${formatCount(overview.attemptsCompleted)} attempts`
              : undefined
          }
          accent={colors.textSecondary}
        />
        <MetricCard
          icon="Percent"
          label="Score percentage"
          value={formatPercent(overview.scorePercentage)}
          caption={
            overview.maxMarks > 0
              ? `${formatCount(overview.marksObtained)} / ${formatCount(overview.maxMarks)} marks`
              : undefined
          }
          accent={colors.textSecondary}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  grid: { gap: Spacing.md },
  row: { flexDirection: "row", gap: Spacing.md },
  bar: { marginTop: Spacing.xs },
});

export default PerformanceSummaryGrid;
