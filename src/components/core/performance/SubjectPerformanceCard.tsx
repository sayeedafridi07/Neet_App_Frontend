import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { SubjectAnalytics } from "@/types";
import {
  classifyPerformance,
  formatCount,
  formatPercent,
} from "@/utils/analytics";
import { Pressable, StyleSheet, View } from "react-native";
import PerformanceBadge from "./PerformanceBadge";
import { levelColor, subjectColor, subjectIcon } from "./performanceColors";
import ProgressBar from "./ProgressBar";

type Colors = ReturnType<typeof useTheme>["colors"];

interface Props {
  item: SubjectAnalytics;
  onPress: (item: SubjectAnalytics) => void;
}

const SubjectPerformanceCard = ({ item, onPress }: Props) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const slug = item.subjectName.toLowerCase();
  const tint = subjectColor(slug, colors);
  const level = classifyPerformance(item);
  const rated = level !== "INSUFFICIENT_DATA" && level !== "NOT_STARTED";
  const notStarted = level === "NOT_STARTED";

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: `${tint}22` }]}>
        <AppIcon name={subjectIcon(slug)} size={22} color={tint} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText
            variant="bodyMedium"
            style={[styles.flex, styles.text]}
            numberOfLines={1}
          >
            {item.subjectName}
          </AppText>
          <PerformanceBadge level={level} />
        </View>

        <View style={styles.statsRow}>
          <AppText
            variant="cardTitle"
            style={notStarted ? styles.muted : styles.text}
          >
            {notStarted ? "—" : formatPercent(item.accuracy)}
          </AppText>
          <AppText variant="caption" style={styles.secondary}>
            {notStarted
              ? "No questions yet"
              : `${formatCount(item.attemptedQuestions)} questions`}
          </AppText>
        </View>

        <ProgressBar
          value={notStarted ? null : item.accuracy}
          color={rated ? levelColor(level, colors) : colors.textMuted}
        />
      </View>

      <AppIcon name="ChevronRight" size={20} color={colors.textMuted} />
    </Pressable>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    text: { color: colors.text },
    secondary: { color: colors.textSecondary },
    muted: { color: colors.textMuted },
    pressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
    icon: {
      width: 44,
      height: 44,
      borderRadius: Radius.md,
      alignItems: "center",
      justifyContent: "center",
    },
    body: { flex: 1, gap: Spacing.xs },
    titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
    statsRow: { flexDirection: "row", alignItems: "baseline", gap: Spacing.sm },
    flex: { flex: 1 },
  });

export default SubjectPerformanceCard;
