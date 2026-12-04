import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { TrendGroupBy, TrendSeries } from "@/types";
import {
  formatBucketLabel,
  formatBucketTitle,
  formatCount,
  formatPercent,
  GROUP_BY_LABELS,
} from "@/utils/analytics";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import AccuracyLineChart from "./charts/AccuracyLineChart";
import AnswerCountsChart from "./charts/AnswerCountsChart";
import { xScale } from "./charts/chartGeometry";
import FilterChips from "./FilterChips";
import { answerColors, subjectColor } from "./performanceColors";
import SectionHeader from "./SectionHeader";
import { Skeleton } from "./Skeleton";
import { InlineError } from "./StateViews";

type Colors = ReturnType<typeof useTheme>["colors"];

const TOOLTIP_WIDTH = 156;

interface TrendCardProps {
  series: TrendSeries[] | undefined;
  groupBy: TrendGroupBy;
  groupByOptions: TrendGroupBy[];
  onGroupByChange: (g: TrendGroupBy) => void;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** Show Overall / subject chips (overview screen) */
  showSeriesSwitch?: boolean;
}

/** Accuracy line + correct/incorrect bars sharing one selected bucket. */
const TrendCard = ({
  series,
  groupBy,
  groupByOptions,
  onGroupByChange,
  isLoading,
  isError,
  onRetry,
  showSeriesSwitch = false,
}: TrendCardProps) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const palette = answerColors(colors);
  const [width, setWidth] = useState(0);
  const [seriesKey, setSeriesKey] = useState("overall");
  const [selection, setSelection] = useState<{
    signature: string;
    index: number;
  } | null>(null);

  const active =
    series?.find((s) => s.key === seriesKey) ?? series?.[0] ?? undefined;
  const points = active?.points ?? [];
  const values = points.map((p) => p.accuracy);
  const labels = points.map((p) => formatBucketLabel(p.date, groupBy));
  const lineColor = active?.subject
    ? subjectColor(active.subject.slug, colors)
    : colors.primary;

  // Selection resets whenever the plotted data changes
  const signature = `${active?.key}|${groupBy}|${points[0]?.date}|${points.length}`;
  const selectedIndex =
    selection?.signature === signature ? selection.index : null;
  const onSelect = (index: number) => setSelection({ signature, index });
  const selected = selectedIndex !== null ? points[selectedIndex] : null;

  const answered = values.filter((v): v is number => v !== null);
  const hasData = answered.length > 0;
  const delta =
    answered.length >= 2 ? answered[answered.length - 1] - answered[0] : null;

  const tooltipLeft =
    selectedIndex !== null && width > 0
      ? Math.min(
          width - TOOLTIP_WIDTH,
          Math.max(
            0,
            xScale(width, points.length).xFor(selectedIndex) -
              TOOLTIP_WIDTH / 2,
          ),
        )
      : 0;

  return (
    <View style={styles.card}>
      <SectionHeader
        title="Performance trend"
        subtitle="Accuracy over time"
        right={
          delta !== null && Math.abs(delta) >= 0.1 ? (
            <View
              style={[
                styles.delta,
                {
                  backgroundColor:
                    (delta >= 0 ? colors.success : colors.error) + "1F",
                },
              ]}
            >
              <AppIcon
                name={delta >= 0 ? "TrendingUp" : "TrendingDown"}
                size={14}
                color={delta >= 0 ? colors.success : colors.error}
              />
              <AppText
                variant="caption"
                style={{
                  color: delta >= 0 ? colors.success : colors.error,
                  fontWeight: "600",
                }}
              >
                {delta >= 0 ? "+" : "−"}
                {Math.abs(delta).toFixed(1)} pts
              </AppText>
            </View>
          ) : null
        }
      />

      {showSeriesSwitch && series && series.length > 1 && (
        <FilterChips
          value={active?.key ?? "overall"}
          onChange={setSeriesKey}
          options={series.map((s) => ({
            value: s.key,
            label: s.subject?.name ?? "Overall",
            color: s.subject
              ? subjectColor(s.subject.slug, colors)
              : colors.primary,
          }))}
        />
      )}

      {groupByOptions.length > 1 && (
        <FilterChips
          value={groupBy}
          onChange={onGroupByChange}
          options={groupByOptions.map((g) => ({
            value: g,
            label: GROUP_BY_LABELS[g],
          }))}
        />
      )}

      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {isError && !series ? (
          <InlineError
            message="Couldn't load your trend."
            onRetry={onRetry}
            style={styles.inlineError}
          />
        ) : isLoading && !series ? (
          <Skeleton height={220} radius={Radius.md} />
        ) : !hasData ? (
          <View style={styles.noData}>
            <AppIcon name="ChartSpline" size={28} color={colors.textMuted} />
            <AppText variant="small" style={styles.noDataText}>
              No answered questions in this period yet.
            </AppText>
          </View>
        ) : width > 0 ? (
          <>
            {/* Tooltip strip: follows the selected point */}
            <View style={styles.tooltipStrip}>
              {selected ? (
                <View style={[styles.tooltip, { left: tooltipLeft }]}>
                  <AppText
                    variant="caption"
                    style={styles.tooltipSub}
                    numberOfLines={1}
                  >
                    {formatBucketTitle(selected.date, groupBy)}
                  </AppText>
                  <AppText
                    variant="smallBold"
                    style={styles.tooltipMain}
                    numberOfLines={1}
                  >
                    {selected.accuracy === null
                      ? "No practice"
                      : `${formatPercent(selected.accuracy)} accuracy`}
                  </AppText>
                  {selected.accuracy !== null && (
                    <AppText
                      variant="caption"
                      style={styles.tooltipSub}
                      numberOfLines={1}
                    >
                      {formatCount(selected.correct)} correct ·{" "}
                      {formatCount(selected.wrong)} wrong
                    </AppText>
                  )}
                </View>
              ) : (
                <AppText variant="caption" style={styles.muted}>
                  Tap or slide across the chart for details
                </AppText>
              )}
            </View>

            <AccuracyLineChart
              width={width}
              values={values}
              labels={labels}
              color={lineColor}
              selectedIndex={selectedIndex}
              onSelect={onSelect}
            />

            <View style={styles.subHeader}>
              <AppText variant="smallBold" style={styles.text}>
                Correct vs incorrect
              </AppText>
              <View style={styles.legend}>
                {(
                  [
                    ["Correct", palette.correct],
                    ["Incorrect", palette.wrong],
                  ] as const
                ).map(([label, color]) => (
                  <View key={label} style={styles.legendItem}>
                    <View style={[styles.dot, { backgroundColor: color }]} />
                    <AppText variant="caption" style={styles.secondary}>
                      {label}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
            <AnswerCountsChart
              width={width}
              data={points}
              selectedIndex={selectedIndex}
              onSelect={onSelect}
            />
          </>
        ) : null}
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
    muted: { color: colors.textMuted },
    noDataText: { color: colors.textSecondary, textAlign: "center" },
    inlineError: { backgroundColor: colors.background },
    tooltipMain: { color: colors.background },
    tooltipSub: { color: colors.background, opacity: 0.75 },
    delta: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: Radius.full,
    },
    tooltipStrip: { height: 60, justifyContent: "center" },
    tooltip: {
      position: "absolute",
      top: 0,
      width: TOOLTIP_WIDTH,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: Radius.md,
      backgroundColor: colors.text,
    },
    noData: {
      alignItems: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.xxxl,
    },
    subHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: Spacing.lg,
      marginBottom: Spacing.sm,
    },
    legend: { flexDirection: "row", gap: Spacing.md },
    legendItem: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
    dot: { width: 8, height: 8, borderRadius: Radius.full },
  });

export default TrendCard;
