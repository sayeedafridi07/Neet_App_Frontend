import AnswerBreakdownCard from "@/components/core/performance/AnswerBreakdownCard";
import ProgressBar from "@/components/core/performance/ProgressBar";
import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { useQuizResult } from "@/hooks/useQuizResult";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { formatPercent } from "@/utils/analytics";
import { formatTotalDuration } from "@/utils/duration";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

/** The backend has no pass mark, so the headline is based on score %. */
const getVerdict = (percent: number) => {
  if (percent >= 70)
    return {
      title: "Excellent work!",
      subtitle: "You've got a strong grip on this topic.",
      icon: "Trophy" as const,
    };
  if (percent >= 40)
    return {
      title: "Good effort!",
      subtitle: "Review the questions you missed to push your score higher.",
      icon: "Medal" as const,
    };
  return {
    title: "You can do better!",
    subtitle: "Review your answers and try the quiz again.",
    icon: "Target" as const,
  };
};

const formatDateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

const QuizResultScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuizResult(attemptId);
  const summary = response?.data?.result;

  if (isLoading || !summary) {
    return (
      <SafeAreaView style={styles.container}>
        <AppTopBar title="Result" />
        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={styles.empty} />
        ) : (
          <Pressable onPress={() => refetch()} style={styles.empty}>
            <AppText variant="small" style={styles.muted}>
              {isError
                ? "Couldn't load your result. Tap to retry."
                : "Result not found."}
            </AppText>
          </Pressable>
        )}
      </SafeAreaView>
    );
  }

  const { quiz, correctCount, wrongCount, skippedCount } = summary;
  const score = summary.score ?? 0;
  const percent = quiz.totalMarks > 0 ? (score / quiz.totalMarks) * 100 : 0;
  const attempted = correctCount + wrongCount;
  const accuracy = attempted > 0 ? (correctCount / attempted) * 100 : 0;
  const verdict = getVerdict(percent);
  const verdictColor =
    percent >= 70
      ? colors.success
      : percent >= 40
        ? colors.warning
        : colors.error;

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar title="Result" onBackPress={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Verdict */}
        <Animated.View entering={FadeInDown} style={styles.hero}>
          <Animated.View
            entering={ZoomIn.springify()}
            style={[styles.badge, { backgroundColor: `${verdictColor}22` }]}
          >
            <AppIcon name={verdict.icon} size={28} color={verdictColor} />
          </Animated.View>
          <View style={styles.flex}>
            <AppText variant="cardTitle" style={styles.text}>
              {verdict.title}
            </AppText>
            <AppText variant="small" style={styles.muted}>
              {verdict.subtitle}
            </AppText>
          </View>
        </Animated.View>

        {/* Score — same layout as the analysis overall-accuracy card */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.card}>
          <View style={styles.titleRow}>
            <AppText
              variant="cardTitle"
              style={[styles.flex, styles.text]}
              numberOfLines={1}
            >
              {quiz.title}
            </AppText>
            <View
              style={[styles.pill, { backgroundColor: `${verdictColor}1F` }]}
            >
              <AppText variant="caption" style={{ color: verdictColor }}>
                {formatPercent(percent)}
              </AppText>
            </View>
          </View>

          <View style={styles.scoreRow}>
            <AppText variant="display" style={{ color: verdictColor }}>
              {score}
            </AppText>
            <AppText variant="subtitle" style={styles.muted}>
              / {quiz.totalMarks} marks
            </AppText>
          </View>

          <ProgressBar value={percent} color={verdictColor} height={8} />

          <View style={styles.divider}>
            {[
              { label: "Accuracy", value: formatPercent(accuracy) },
              {
                label: "Attempted",
                value: `${attempted} / ${quiz.totalQuestions}`,
              },
              {
                label: "Time taken",
                value:
                  summary.timeTakenSeconds != null
                    ? formatTotalDuration(summary.timeTakenSeconds)
                    : "—",
              },
            ].map((r) => (
              <View key={r.label} style={styles.row}>
                <AppText variant="small" style={styles.muted}>
                  {r.label}
                </AppText>
                <AppText variant="smallBold" style={styles.text}>
                  {r.value}
                </AppText>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200)}>
          <AnswerBreakdownCard
            answers={{
              correctAnswers: correctCount,
              wrongAnswers: wrongCount,
              skippedAnswers: skippedCount,
            }}
          />
        </Animated.View>

        <AppText variant="caption" style={styles.meta}>
          Submitted {formatDateTime(summary.submittedAt)}
        </AppText>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.md) },
        ]}
      >
        <AppButton
          variant="outline"
          style={styles.btn}
          onPress={() =>
            router.push({
              pathname: "/quiz/review/[attemptId]",
              params: { attemptId },
            })
          }
        >
          Review Answers
        </AppButton>
        <AppButton
          style={styles.btn}
          onPress={() =>
            router.replace({
              pathname: "/quiz/[id]",
              params: { id: quiz.id },
            })
          }
        >
          Retake Quiz
        </AppButton>
      </View>
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    empty: { alignItems: "center", marginTop: Spacing.xl },
    text: { color: colors.text },
    muted: { color: colors.textSecondary },
    flex: { flex: 1 },
    content: {
      gap: Spacing.lg,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.lg,
      paddingBottom: Spacing.section,
    },

    hero: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    badge: {
      width: 56,
      height: 56,
      borderRadius: Radius.md,
      alignItems: "center",
      justifyContent: "center",
    },

    card: {
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    pill: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: Radius.full,
    },
    scoreRow: { flexDirection: "row", alignItems: "baseline", gap: Spacing.sm },
    divider: {
      gap: Spacing.sm,
      paddingTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    row: { flexDirection: "row", justifyContent: "space-between" },
    meta: { color: colors.textMuted, textAlign: "center" },

    footer: {
      flexDirection: "row",
      gap: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    btn: { flex: 1 },
  });

export default QuizResultScreen;
