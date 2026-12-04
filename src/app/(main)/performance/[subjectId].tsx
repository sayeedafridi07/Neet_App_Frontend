import ChapterPerformanceCard from "@/components/core/performance/ChapterPerformanceCard";
import FilterChips from "@/components/core/performance/FilterChips";
import {
  levelColor,
  subjectColor,
} from "@/components/core/performance/performanceColors";
import SectionHeader from "@/components/core/performance/SectionHeader";
import {
  PerformanceSkeleton,
  SkeletonCard,
} from "@/components/core/performance/Skeleton";
import {
  EmptyState,
  InfoBanner,
  InlineError,
} from "@/components/core/performance/StateViews";
import SubjectSummaryCard from "@/components/core/performance/SubjectSummaryCard";
import TrendCard from "@/components/core/performance/TrendCard";
import { AppButton } from "@/components/ui/AppButton";
import AppSegmentedControl from "@/components/ui/AppSegmentedControl";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { useClasses } from "@/hooks/useClasses";
import {
  useSubjectPerformance,
  type ChapterPerformanceItem,
} from "@/hooks/usePerformanceAnalytics";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AnalyticsPeriod, PerformanceLevel, TrendGroupBy } from "@/types";
import {
  classifyPerformance,
  GROUP_BY_FOR_PERIOD,
  PERFORMANCE_THRESHOLDS,
  PERIOD_OPTIONS,
  resolveGroupBy,
} from "@/utils/analytics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

type ChapterFilter = "ALL" | Exclude<PerformanceLevel, "INSUFFICIENT_DATA">;

const CHAPTER_FILTERS: { label: string; value: ChapterFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Strong", value: "STRONG" },
  { label: "Average", value: "AVERAGE" },
  { label: "Needs Improvement", value: "NEEDS_IMPROVEMENT" },
  { label: "Not Started", value: "NOT_STARTED" },
];

const isPeriod = (p: string | undefined): p is AnalyticsPeriod =>
  PERIOD_OPTIONS.some((o) => o.value === p);

const SubjectPerformanceScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const params = useLocalSearchParams<{
    subjectId: string;
    name?: string;
    slug?: string;
    period?: string;
    classId?: string;
  }>();
  const { subjectId } = params;

  const [period, setPeriod] = useState<AnalyticsPeriod>(
    isPeriod(params.period) ? params.period : "30d",
  );
  const [preferredGroupBy, setPreferredGroupBy] = useState<TrendGroupBy>();
  const groupBy = resolveGroupBy(period, preferredGroupBy);
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>("ALL");

  // Class 11 / 12 — defaults to the class chosen on the overview, else the first
  const {
    classes,
    isLoading: isClassesLoading,
    isError: isClassesError,
    refetch: refetchClasses,
  } = useClasses();
  const [selectedClassId, setSelectedClassId] = useState(
    params.classId || undefined,
  );
  const classId =
    classes.find((c) => c.id === selectedClassId)?.id ?? classes[0]?.id;
  const classOptions = classes.map((c) => ({ label: c.name, value: c.id }));

  const { overview, chapters, chapterItems, trends, refetchAll } =
    useSubjectPerformance({ subjectId, classId, period, groupBy });
  const refresh = () => (classId ? refetchAll() : refetchClasses());
  const pullToRefresh = usePullToRefresh(refresh);

  const summary = overview.data;
  const subject = chapters.data?.subject;
  const subjectName = subject?.name || params.name || "Subject";
  const coverageColor = subjectColor(subject?.slug || params.slug, colors);
  const subjectLevel = summary ? classifyPerformance(summary) : null;
  const notPractised =
    !!summary &&
    summary.attemptsCompleted === 0 &&
    summary.questionsAttempted === 0;
  const isUpdating = overview.isPlaceholderData || chapters.isPlaceholderData;

  const counts = chapterItems.reduce<Partial<Record<PerformanceLevel, number>>>(
    (acc, c) => ({ ...acc, [c.level]: (acc[c.level] ?? 0) + 1 }),
    {},
  );
  const filterOptions = CHAPTER_FILTERS.map((f) => ({
    ...f,
    count: f.value === "ALL" ? chapterItems.length : (counts[f.value] ?? 0),
    color: f.value === "ALL" ? undefined : levelColor(f.value, colors),
  }));
  const visibleChapters =
    chapterFilter === "ALL"
      ? chapterItems
      : chapterItems.filter((c) => c.level === chapterFilter);

  const startPractising = () =>
    router.push({ pathname: "/mcq-practice", params: { subjectId } });

  const firstLoad =
    !summary &&
    !chapters.data &&
    (overview.isLoading || chapters.isLoading || isClassesLoading);

  const header = (
    <View style={styles.header}>
      {classOptions.length > 0 && classId && (
        <AppSegmentedControl
          options={classOptions}
          value={classId}
          onChange={setSelectedClassId}
        />
      )}
      <FilterChips
        options={PERIOD_OPTIONS}
        value={period}
        onChange={setPeriod}
      />

      {firstLoad ? (
        <PerformanceSkeleton variant="subject" />
      ) : (
        <View style={[styles.sections, isUpdating && styles.updating]}>
          {isClassesError && !classId ? (
            <InlineError
              message="Couldn't load classes."
              onRetry={refetchClasses}
            />
          ) : summary && subjectLevel ? (
            notPractised ? (
              <EmptyState
                icon="BookOpenCheck"
                title={
                  period === "all"
                    ? `You haven't practised ${subjectName} yet`
                    : "No practice in this period"
                }
                message={
                  period === "all"
                    ? "Complete a practice set to see your accuracy and chapter strengths here."
                    : "Try a longer period, or practise a set to add to it."
                }
                actionLabel="Start Practising"
                onAction={startPractising}
                secondaryLabel={period === "all" ? undefined : "Show all time"}
                onSecondary={() => setPeriod("all")}
              />
            ) : (
              <>
                {summary.questionsAttempted <
                  PERFORMANCE_THRESHOLDS.minAnswered && (
                  <InfoBanner
                    message={`Answer at least ${PERFORMANCE_THRESHOLDS.minAnswered} questions in ${subjectName} to get a performance rating.`}
                  />
                )}
                <SubjectSummaryCard summary={summary} level={subjectLevel} />
                <TrendCard
                  points={trends.data}
                  color={coverageColor}
                  groupBy={groupBy}
                  groupByOptions={GROUP_BY_FOR_PERIOD[period]}
                  onGroupByChange={setPreferredGroupBy}
                  isLoading={trends.isLoading}
                  isError={trends.isError}
                  onRetry={() => trends.refetch()}
                />
              </>
            )
          ) : overview.isError ? (
            <InlineError
              message="Couldn't load the subject summary."
              onRetry={() => overview.refetch()}
            />
          ) : null}

          <SectionHeader
            title="Chapter-wise performance"
            subtitle="Accuracy shows how well you answer. Coverage shows how much of the question bank you've attempted."
            style={styles.chapterHeader}
          />
          {chapterItems.length > 0 && (
            <FilterChips
              options={filterOptions}
              value={chapterFilter}
              onChange={setChapterFilter}
            />
          )}
        </View>
      )}
    </View>
  );

  const renderEmpty = () => {
    if (firstLoad) return null;
    if (chapters.isLoading)
      return (
        <View style={styles.sections}>
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} height={140} />
          ))}
        </View>
      );
    if (chapters.isError)
      return (
        <InlineError
          message="Couldn't load chapters."
          onRetry={() => chapters.refetch()}
        />
      );
    if (chapterItems.length > 0)
      return (
        <View style={styles.noResults}>
          <AppText variant="small" style={styles.muted}>
            No chapters match this filter.
          </AppText>
          <AppButton
            variant="ghost"
            size="small"
            onPress={() => setChapterFilter("ALL")}
          >
            Show all chapters
          </AppButton>
        </View>
      );
    if (!classId) return null;
    return (
      <View style={styles.noResults}>
        <AppText variant="small" style={styles.muted}>
          No chapters available for this class yet.
        </AppText>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar title={subjectName} />
      <FlatList
        data={firstLoad ? [] : visibleChapters}
        keyExtractor={(item: ChapterPerformanceItem) => item.chapter.id}
        renderItem={({ item }) => (
          <ChapterPerformanceCard item={item} coverageColor={coverageColor} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={renderEmpty()}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={pullToRefresh.refreshing}
        onRefresh={pullToRefresh.onRefresh}
        initialNumToRender={6}
        windowSize={7}
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    list: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.section * 2,
      gap: Spacing.md,
    },
    header: {
      gap: Spacing.md,
      paddingTop: Spacing.sm,
      marginBottom: Spacing.xs,
    },
    sections: { gap: Spacing.lg },
    updating: { opacity: 0.6 },
    chapterHeader: { marginTop: Spacing.sm },
    noResults: {
      alignItems: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.xxl,
      borderRadius: Radius.lg,
      backgroundColor: colors.surface,
    },
    muted: { color: colors.textSecondary },
  });

export default SubjectPerformanceScreen;
