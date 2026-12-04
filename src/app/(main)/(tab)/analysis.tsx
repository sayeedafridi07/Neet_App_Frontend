import AnswerBreakdownCard from "@/components/core/performance/AnswerBreakdownCard";
import FilterChips from "@/components/core/performance/FilterChips";
import PerformanceSummaryGrid from "@/components/core/performance/PerformanceSummaryGrid";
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
import SubjectPerformanceCard from "@/components/core/performance/SubjectPerformanceCard";
import TrendCard from "@/components/core/performance/TrendCard";
import AppIcon from "@/components/ui/AppIcon";
import AppSegmentedControl from "@/components/ui/AppSegmentedControl";
import { AppText } from "@/components/ui/AppText";
import { useClasses } from "@/hooks/useClasses";
import {
  usePerformanceOverview,
  type SubjectPerformanceItem,
} from "@/hooks/usePerformanceAnalytics";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AnalyticsPeriod, TrendGroupBy } from "@/types";
import {
  GROUP_BY_FOR_PERIOD,
  PERFORMANCE_THRESHOLDS,
  PERIOD_OPTIONS,
  resolveGroupBy,
} from "@/utils/analytics";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const ALL_CLASSES = "all";
const DEFAULT_PERIOD: AnalyticsPeriod = "30d";

const PerformanceScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [period, setPeriod] = useState<AnalyticsPeriod>(DEFAULT_PERIOD);
  const [classFilter, setClassFilter] = useState(ALL_CLASSES);
  const [preferredGroupBy, setPreferredGroupBy] = useState<TrendGroupBy>();
  const groupBy = resolveGroupBy(period, preferredGroupBy);
  const classId = classFilter === ALL_CLASSES ? undefined : classFilter;

  const { classes } = useClasses();
  const classChips = [
    { label: "All Classes", value: ALL_CLASSES },
    ...classes.map((c) => ({ label: c.name, value: c.id })),
  ];

  const { overview, subjects, subjectItems, trends, refetchAll } =
    usePerformanceOverview({ period, classId, groupBy });

  const pullToRefresh = usePullToRefresh(refetchAll);

  const summary = overview.data?.data;
  const isFiltered = period !== "all" || !!classId;
  const hasNoPractice =
    !!summary &&
    summary.attemptsCompleted === 0 &&
    summary.questionsAttempted === 0;
  const isUpdating = overview.isPlaceholderData || subjects.isPlaceholderData;

  const resetFilters = () => {
    setPeriod("all");
    setClassFilter(ALL_CLASSES);
  };

  const startPractising = () => {
    const subjectId = subjectItems[0]?.subject.id;
    if (subjectId)
      router.push({ pathname: "/mcq-practice", params: { subjectId } });
    else router.navigate("/");
  };

  const openSubject = (item: SubjectPerformanceItem) =>
    router.push({
      pathname: "/performance/[subjectId]",
      params: {
        subjectId: item.subject.id,
        name: item.subject.name,
        slug: item.subject.slug,
        period,
        ...(classId ? { classId } : {}),
      },
    });

  const renderBody = () => {
    // First load
    if (!summary && overview.isLoading) {
      return <PerformanceSkeleton variant="overview" />;
    }

    // Nothing usable came back
    if (!summary && overview.isError && !subjects.data) {
      return (
        <EmptyState
          icon="CloudAlert"
          title="Couldn't load your performance"
          message="Check your connection and try again."
          actionLabel="Retry"
          onAction={refetchAll}
        />
      );
    }

    if (hasNoPractice && !isFiltered) {
      return (
        <EmptyState
          icon="Sparkles"
          title="Your progress starts here"
          message="Solve your first practice set and we'll show your accuracy, strong chapters and where to focus next."
          actionLabel="Start Practising"
          onAction={startPractising}
        />
      );
    }

    if (hasNoPractice) {
      return (
        <EmptyState
          icon="SearchX"
          title="No practice in this view"
          message="You haven't answered any questions for the selected period and class."
          actionLabel="Show all time"
          onAction={resetFilters}
          secondaryLabel="Start Practising"
          onSecondary={startPractising}
        />
      );
    }

    return (
      <View style={[styles.sections, isUpdating && styles.updating]}>
        {summary ? (
          <>
            {summary.questionsAttempted <
              PERFORMANCE_THRESHOLDS.minAnswered && (
              <InfoBanner
                message={`Answer at least ${PERFORMANCE_THRESHOLDS.minAnswered} questions for reliable insights. Keep going!`}
              />
            )}
            <PerformanceSummaryGrid overview={summary} />
            <AnswerBreakdownCard answers={summary.answers} />
          </>
        ) : (
          <InlineError
            message="Couldn't load your summary."
            onRetry={() => overview.refetch()}
          />
        )}

        <TrendCard
          series={trends.data?.data?.series}
          groupBy={groupBy}
          groupByOptions={GROUP_BY_FOR_PERIOD[period]}
          onGroupByChange={setPreferredGroupBy}
          isLoading={trends.isLoading}
          isError={trends.isError}
          onRetry={() => trends.refetch()}
          showSeriesSwitch
        />

        <View style={styles.subjects}>
          <SectionHeader
            title="Subject-wise performance"
            subtitle="Tap a subject for chapter-wise insights"
          />
          {subjects.isLoading && !subjects.data ? (
            [0, 1, 2].map((i) => <SkeletonCard key={i} height={88} />)
          ) : subjects.isError && !subjects.data ? (
            <InlineError
              message="Couldn't load subjects."
              onRetry={() => subjects.refetch()}
            />
          ) : (
            subjectItems.map((item) => (
              <SubjectPerformanceCard
                key={item.subject.id}
                item={item}
                onPress={openSubject}
              />
            ))
          )}
        </View>

        <Pressable
          onPress={() => router.push("/attempts")}
          style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
        >
          <AppIcon
            name="ClipboardClock"
            size={20}
            color={colors.textSecondary}
          />
          <AppText variant="bodyMedium" style={styles.linkText}>
            Attempt history
          </AppText>
          <AppIcon name="ChevronRight" size={20} color={colors.textMuted} />
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            {...pullToRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <View style={styles.header}>
          <AppText variant="title" style={styles.title}>
            Your Performance
          </AppText>
          <AppText variant="small" style={styles.subtitle}>
            Track your progress and improve every day.
          </AppText>
        </View>

        <View style={styles.filters}>
          <AppSegmentedControl
            options={PERIOD_OPTIONS}
            value={period}
            onChange={setPeriod}
          />
          {classes.length > 0 && (
            <FilterChips
              options={classChips}
              value={classFilter}
              onChange={setClassFilter}
            />
          )}
        </View>

        {renderBody()}
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.section * 2,
    },
    header: {
      paddingTop: Spacing.md,
      gap: Spacing.xs,
    },
    title: { color: colors.text },
    subtitle: { color: colors.textSecondary },
    filters: {
      gap: Spacing.lg,
      marginVertical: Spacing.xl,
    },
    sections: { gap: Spacing.lg },
    updating: { opacity: 0.6 },
    subjects: { gap: Spacing.md, marginTop: Spacing.sm },
    linkRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      backgroundColor: colors.surface,
    },
    linkText: { flex: 1, color: colors.text },
    pressed: { opacity: 0.8 },
  });

export default PerformanceScreen;
