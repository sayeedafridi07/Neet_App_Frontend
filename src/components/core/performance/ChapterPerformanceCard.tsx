import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ChapterAnalytics } from "@/types";
import {
  classifyPerformance,
  formatCount,
  formatPercent,
} from "@/utils/analytics";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import PerformanceBadge from "./PerformanceBadge";
import { levelColor } from "./performanceColors";
import ProgressBar from "./ProgressBar";

type Colors = ReturnType<typeof useTheme>["colors"];

interface Props {
  item: ChapterAnalytics;
}

/** Chapter accuracy and questions attempted — same layout as SubjectPerformanceCard. */
const ChapterPerformanceCard = ({ item }: Props) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const level = classifyPerformance(item);
  const rated = level !== "INSUFFICIENT_DATA" && level !== "NOT_STARTED";
  const notStarted = level === "NOT_STARTED";

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <AppText
          variant="bodyMedium"
          style={[styles.flex, styles.text]}
          numberOfLines={2}
        >
          {item.chapterName}
        </AppText>
        <PerformanceBadge level={level} />
      </View>

      {!notStarted && (
        <>
          <View style={styles.statsRow}>
            <AppText variant="cardTitle" style={styles.text}>
              {formatPercent(item.accuracy)}
            </AppText>
            <AppText variant="caption" style={styles.secondary}>
              {formatCount(item.totalQuestions)} questions
            </AppText>
          </View>

          <ProgressBar
            value={item.accuracy}
            color={rated ? levelColor(level, colors) : colors.textMuted}
          />
        </>
      )}
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      gap: Spacing.xs,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    text: { color: colors.text },
    secondary: { color: colors.textSecondary },
    titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
    statsRow: { flexDirection: "row", alignItems: "baseline", gap: Spacing.sm },
    flex: { flex: 1 },
  });

export default memo(ChapterPerformanceCard);
