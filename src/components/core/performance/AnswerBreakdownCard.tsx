import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AnswerBreakdown } from "@/types";
import { formatCount, formatPercent, percentOf } from "@/utils/analytics";
import { StyleSheet, View } from "react-native";
import DonutChart from "./charts/DonutChart";
import { answerColors } from "./performanceColors";
import SectionHeader from "./SectionHeader";

type Colors = ReturnType<typeof useTheme>["colors"];

/** Donut of correct / incorrect / skipped with total in the centre and a legend. */
const AnswerBreakdownCard = ({ answers }: { answers: AnswerBreakdown }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const palette = answerColors(colors);
  const total = answers.correct + answers.wrong + answers.skipped;

  const rows = [
    {
      key: "correct",
      label: "Correct",
      value: answers.correct,
      color: palette.correct,
    },
    {
      key: "wrong",
      label: "Incorrect",
      value: answers.wrong,
      color: palette.wrong,
    },
    {
      key: "skipped",
      label: "Skipped",
      value: answers.skipped,
      color: colors.textMuted,
    },
  ];

  return (
    <View style={styles.card}>
      <SectionHeader title="Answer breakdown" />
      <View style={styles.body}>
        <DonutChart
          segments={rows.map((r) => ({
            key: r.key,
            value: r.value,
            color: r.key === "skipped" ? colors.textMuted + "66" : r.color,
          }))}
        >
          <AppText variant="title" style={styles.text}>
            {formatCount(total)}
          </AppText>
          <AppText variant="caption" style={styles.secondary}>
            questions
          </AppText>
        </DonutChart>

        <View style={styles.legend}>
          {rows.map((r) => (
            <View key={r.key} style={styles.legendRow}>
              <View style={[styles.swatch, { backgroundColor: r.color }]} />
              <View style={styles.legendText}>
                <AppText variant="small" style={styles.secondary}>
                  {r.label}
                </AppText>
                <AppText variant="bodyMedium" style={styles.text}>
                  {formatCount(r.value)}
                  <AppText variant="caption" style={styles.muted}>
                    {"  "}
                    {formatPercent(percentOf(r.value, total))}
                  </AppText>
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      borderRadius: Radius.lg,
      padding: Spacing.lg,
      gap: Spacing.lg,
      backgroundColor: colors.surface,
    },
    text: { color: colors.text },
    secondary: { color: colors.textSecondary },
    muted: { color: colors.textMuted },
    body: { flexDirection: "row", alignItems: "center", gap: Spacing.xl },
    legend: { flex: 1, gap: Spacing.md },
    legendRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
    swatch: { width: 10, height: 10, borderRadius: Radius.full },
    legendText: { flex: 1 },
  });

export default AnswerBreakdownCard;
