import { getMyAttempts } from "@/api/quizAttempts.api";
import FilterChips from "@/components/core/performance/FilterChips";
import { answerColors } from "@/components/core/performance/performanceColors";
import { Skeleton } from "@/components/core/performance/Skeleton";
import {
  EmptyState,
  InlineError,
} from "@/components/core/performance/StateViews";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { QuizAttemptHistoryItem, QuizType } from "@/types";
import { computeAccuracy, formatCount, formatPercent } from "@/utils/analytics";
import { formatDate } from "@/utils/format";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];
type TypeFilter = "ALL" | QuizType;

const PAGE_SIZE = 10;

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "CHAPTER", label: "Chapter" },
  { value: "TEST_SERIES", label: "Test Series" },
];

const formatDuration = (seconds: number | null) => {
  if (seconds === null) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s.toString().padStart(2, "0")}s` : `${s}s`;
};

/** Every quiz attempt, newest first (reached from the Performance tab). */
const AttemptHistoryScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [type, setType] = useState<TypeFilter>("ALL");

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["my-attempts", type],
    queryFn: ({ pageParam }) =>
      getMyAttempts({
        page: pageParam,
        limit: PAGE_SIZE,
        type: type === "ALL" ? undefined : type,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const p = lastPage?.data?.pagination;
      return p && p.page < p.totalPages ? p.page + 1 : undefined;
    },
  });

  const attempts = data?.pages.flatMap((p) => p?.data?.attempts ?? []) ?? [];

  useEffect(() => {
    console.log(
      "[attempt-history] attempts:",
      JSON.stringify(attempts, null, 2),
    );
  }, [data]);
  const total = data?.pages[0]?.data?.pagination?.total;

  const pullToRefresh = usePullToRefresh(refetch);

  const openAttempt = (a: QuizAttemptHistoryItem) => {
    if (a.status === "IN_PROGRESS") {
      router.push({ pathname: "/quiz/[id]", params: { id: a.quiz.id } });
    } else {
      router.push({
        pathname: "/quiz/result/[attemptId]",
        params: { attemptId: a.attemptId },
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar title="All Test Results" />

      <FlatList
        data={attempts}
        keyExtractor={(item) => item.attemptId}
        renderItem={({ item }) => (
          <AttemptCard attempt={item} onPress={() => openAttempt(item)} />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText variant="small" style={styles.secondary}>
              {typeof total === "number"
                ? `${formatCount(total)} attempt${total === 1 ? "" : "s"} · tap one to review`
                : "Your attempted quizzes. Tap one to review."}
            </AppText>
            <FilterChips
              value={type}
              onChange={setType}
              options={TYPE_OPTIONS}
            />
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={pullToRefresh.refreshing}
        onRefresh={pullToRefresh.onRefresh}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator color={colors.primary} />
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.list}>
              {Array.from({ length: 5 }, (_, i) => (
                <View key={i} style={styles.skeletonCard}>
                  <Skeleton width="70%" height={16} />
                  <Skeleton width="40%" height={12} />
                  <Skeleton height={8} radius={Radius.full} />
                </View>
              ))}
            </View>
          ) : isError ? (
            <InlineError
              message="Couldn't load your attempts."
              onRetry={() => refetch()}
            />
          ) : (
            <EmptyState
              icon="History"
              title="No attempts yet"
              message={
                type === "ALL"
                  ? "Quizzes you attempt will show up here."
                  : "No attempts of this type yet."
              }
            />
          )
        }
      />
    </SafeAreaView>
  );
};

/** One attempt: title, score, accuracy and a correct/wrong/skipped split. */
const AttemptCard = ({
  attempt,
  onPress,
}: {
  attempt: QuizAttemptHistoryItem;
  onPress: () => void;
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const palette = answerColors(colors);

  const inProgress = attempt.status === "IN_PROGRESS";
  const {
    correctCount: correct,
    wrongCount: wrong,
    skippedCount: skipped,
  } = attempt;
  const answeredTotal = correct + wrong + skipped;
  const accuracy = computeAccuracy({
    correctAnswers: correct,
    wrongAnswers: wrong,
  });
  const accent =
    accuracy === null
      ? colors.textMuted
      : accuracy >= 80
        ? colors.success
        : accuracy >= 50
          ? colors.warning
          : colors.error;
  const duration = formatDuration(attempt.timeTakenSeconds);
  const meta = [
    attempt.quiz.type === "TEST_SERIES" ? "Test Series" : "Chapter",
    formatDate(attempt.submittedAt ?? attempt.startedAt),
    duration,
  ].filter(Boolean);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.row}>
        <View style={styles.cardBody}>
          <AppText variant="bodyMedium" numberOfLines={1} style={styles.text}>
            {attempt.quiz.title}
          </AppText>
          <AppText variant="caption" style={styles.muted} numberOfLines={1}>
            {meta.join(" · ")}
          </AppText>
        </View>
        {inProgress ? (
          <View
            style={[styles.pill, { backgroundColor: colors.primary + "1F" }]}
          >
            <AppIcon name="Play" size={12} color={colors.primary} />
            <AppText
              variant="caption"
              style={[styles.pillText, { color: colors.primary }]}
            >
              Resume
            </AppText>
          </View>
        ) : (
          <View style={styles.scoreBox}>
            <AppText variant="smallBold" style={styles.text}>
              {attempt.score ?? 0}
              <AppText variant="caption" style={styles.muted}>
                /{attempt.quiz.totalMarks}
              </AppText>
            </AppText>
            <AppText
              variant="caption"
              style={[styles.pillText, { color: accent }]}
            >
              {formatPercent(accuracy)}
            </AppText>
          </View>
        )}
      </View>

      {!inProgress && answeredTotal > 0 && (
        <>
          <View style={styles.bar}>
            {(
              [
                [correct, palette.correct],
                [wrong, palette.wrong],
                [skipped, palette.skipped],
              ] as const
            ).map(([n, color], i) =>
              n > 0 ? (
                <View key={i} style={{ flex: n, backgroundColor: color }} />
              ) : null,
            )}
          </View>
          <View style={styles.legend}>
            {(
              [
                ["Correct", correct, palette.correct],
                ["Wrong", wrong, palette.wrong],
                ["Skipped", skipped, palette.skipped],
              ] as const
            ).map(([label, n, color]) => (
              <View key={label} style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: color }]} />
                <AppText variant="caption" style={styles.secondary}>
                  {formatCount(n)} {label}
                </AppText>
              </View>
            ))}
          </View>
        </>
      )}
    </Pressable>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { gap: Spacing.md, paddingTop: Spacing.md },
    text: { color: colors.text },
    secondary: { color: colors.textSecondary },
    muted: { color: colors.textMuted },
    list: { gap: Spacing.md },
    listContent: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.section * 2,
      gap: Spacing.md,
    },
    card: {
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    skeletonCard: {
      gap: Spacing.sm,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    pressed: { backgroundColor: colors.surface },
    row: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    cardBody: { flex: 1, gap: Spacing.xxs },
    scoreBox: { alignItems: "flex-end", gap: Spacing.xxs },
    pill: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: Radius.full,
    },
    pillText: { fontWeight: "600" },
    bar: {
      flexDirection: "row",
      height: 8,
      borderRadius: Radius.full,
      overflow: "hidden",
      backgroundColor: colors.border,
      gap: 2,
    },
    legend: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.md },
    legendItem: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
    dot: { width: 8, height: 8, borderRadius: Radius.full },
  });

export default AttemptHistoryScreen;
