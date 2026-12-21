import { Skeleton } from "@/components/core/performance/Skeleton";
import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ApiQuiz } from "@/types";
import type { ComponentProps, ReactNode } from "react";
import { StyleSheet, View } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

type Props = {
  quiz: ApiQuiz;
  onPress: () => void;
  /** Premium-only for free users: the button is disabled */
  locked?: boolean;
};

export function TestSeriesCard({ quiz, onPress, locked = false }: Props) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const marking = [
    { value: `+${quiz.correctMarks}`, color: colors.success },
    { value: `-${Math.abs(quiz.wrongMarks)}`, color: colors.error },
    { value: `${quiz.skippedMarks}`, color: colors.warning },
  ];

  const renderStat = (
    icon: ComponentProps<typeof AppIcon>["name"],
    tint: string,
    label: string,
    value: ReactNode,
  ) => (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: tint + "22" }]}>
        <AppIcon name={icon} size={16} color={tint} />
      </View>
      <View style={styles.statText}>
        <AppText variant="caption" style={styles.statLabel} numberOfLines={1}>
          {label}
        </AppText>
        {typeof value === "string" ? (
          <AppText variant="bodyMedium" style={styles.statValue}>
            {value}
          </AppText>
        ) : (
          value
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.card}>
      <AppText variant="cardTitle" style={styles.title}>
        {quiz.title}
      </AppText>
      <View style={styles.divider} />
      <View style={styles.stats}>
        {renderStat(
          "Clock",
          colors.primary,
          "Duration",
          quiz.durationMinutes ? `${quiz.durationMinutes} min` : "—",
        )}
        {renderStat(
          "Target",
          colors.success,
          "Marking",
          <View style={styles.markingRow}>
            {marking.map((m) => (
              <View
                key={m.color}
                style={[styles.markingBox, { backgroundColor: m.color + "22" }]}
              >
                <AppText variant="smallBold" style={{ color: m.color }}>
                  {m.value}
                </AppText>
              </View>
            ))}
          </View>,
        )}
        {renderStat(
          "ListOrdered",
          colors.error,
          "Questions",
          String(quiz.questionCount),
        )}
        {renderStat(
          "Trophy",
          colors.warning,
          "Total Marks",
          String(quiz.questionCount * quiz.correctMarks),
        )}
      </View>
      <AppButton
        onPress={onPress}
        disabled={locked}
        variant={locked ? "locked" : "primary"}
      >
        Take Test
      </AppButton>
    </View>
  );
}

/** Placeholder matching TestSeriesCard's layout. */
export function TestSeriesCardSkeleton() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.card}>
      <Skeleton width="70%" height={20} />
      <View style={styles.divider} />
      <View style={styles.stats}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={styles.stat}>
            <Skeleton width={32} height={32} radius={Radius.md} />
            <View style={[styles.statText, { gap: Spacing.xs }]}>
              <Skeleton width="50%" height={10} />
              <Skeleton width="70%" height={14} />
            </View>
          </View>
        ))}
      </View>
      <Skeleton height={48} radius={Radius.md} />
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.md,
    },
    title: { color: colors.text },
    divider: { height: 1, backgroundColor: colors.border },
    stats: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
    stat: {
      flexBasis: "45%",
      flexGrow: 1,
      backgroundColor: colors.background,
      borderRadius: Radius.md,
      padding: Spacing.sm,
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
    },
    statIcon: {
      width: 32,
      height: 32,
      borderRadius: Radius.md,
      alignItems: "center",
      justifyContent: "center",
    },
    statText: { flex: 1 },
    statLabel: { color: colors.textSecondary },
    statValue: { color: colors.text },
    markingRow: { flexDirection: "row", gap: Spacing.xs, marginTop: 2 },
    markingBox: {
      flex: 1,
      alignItems: "center",
      borderRadius: Radius.xs,
    },
  });
