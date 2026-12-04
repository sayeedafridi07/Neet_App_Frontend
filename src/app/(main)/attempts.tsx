import { getMyAttempts } from "@/api/quizAttempts.api";
import { Skeleton } from "@/components/core/performance/Skeleton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { QuizAttemptHistoryItem } from "@/types";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const PAGE_SIZE = 10;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Every quiz attempt, newest first (reached from the Performance tab). */
const AttemptHistoryScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["my-attempts"],
    queryFn: ({ pageParam }) =>
      getMyAttempts({ page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const p = lastPage?.data?.pagination;
      return p && p.page < p.totalPages ? p.page + 1 : undefined;
    },
  });

  const attempts = data?.pages.flatMap((p) => p?.data?.attempts ?? []) ?? [];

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
      <AppTopBar title="Attempt History" />
      <View style={styles.top}>
        <AppText variant="small" style={styles.subtitle}>
          Your attempted quizzes. Tap one to see your score.
        </AppText>
      </View>

      <FlatList
        data={attempts}
        keyExtractor={(item) => item.attemptId}
        renderItem={({ item }) => {
          const inProgress = item.status === "IN_PROGRESS";
          return (
            <Pressable
              onPress={() => openAttempt(item)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <View style={styles.cardBody}>
                <AppText
                  variant="bodyMedium"
                  numberOfLines={1}
                  style={styles.heading}
                >
                  {item.quiz.title}
                </AppText>
                <AppText variant="caption" style={styles.subtitle}>
                  {inProgress
                    ? "In progress · Tap to resume"
                    : formatDate(item.submittedAt ?? item.startedAt)}
                </AppText>
              </View>
              {!inProgress && (
                <AppText variant="smallBold" style={styles.score}>
                  {item.score ?? 0}/{item.quiz.totalMarks}
                </AppText>
              )}
              <AppIcon
                name="ChevronRight"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>
          );
        }}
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
              {Array.from({ length: 6 }, (_, i) => (
                <View key={i} style={styles.card}>
                  <View style={styles.cardBody}>
                    <Skeleton width="70%" height={16} />
                    <Skeleton width="35%" height={12} />
                  </View>
                  <Skeleton width={44} height={16} />
                </View>
              ))}
            </View>
          ) : (
            <Pressable onPress={() => refetch()} style={styles.empty}>
              <AppText variant="small" style={styles.subtitle}>
                {isError
                  ? "Couldn't load your attempts. Tap to retry."
                  : "You haven't attempted any quiz yet."}
              </AppText>
            </Pressable>
          )
        }
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    top: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.md,
      gap: Spacing.xs,
    },
    heading: { color: colors.text },
    list: { gap: Spacing.md },
    listContent: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.section * 2,
      gap: Spacing.md,
    },
    subtitle: { color: colors.textSecondary },
    empty: { alignItems: "center", marginTop: Spacing.xl },
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressed: { backgroundColor: colors.surface },
    cardBody: { flex: 1, gap: Spacing.xxs },
    score: { color: colors.primary },
  });

export default AttemptHistoryScreen;
