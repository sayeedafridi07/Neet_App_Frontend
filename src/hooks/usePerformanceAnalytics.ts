import {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getChaptersAnalytics,
  getSubjectsAnalytics,
} from "@/api/analytics.api";
import type {
  AnalyticsParams,
  ChapterAnalytics,
  PerformanceLevel,
  SubjectAnalytics,
  TrendGroupBy,
} from "@/types";
import { classifyPerformance } from "@/utils/analytics";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

/** Analytics changes after every submitted attempt; keep it fresher than the 5 min default. */
const STALE_TIME = 60 * 1000;

export const analyticsKeys = {
  all: ["analytics"] as const,
  overview: (p: AnalyticsParams) => ["analytics", "overview", p] as const,
  subjects: (p: AnalyticsParams) => ["analytics", "subjects", p] as const,
  chapters: (p: AnalyticsParams) => ["analytics", "chapters", p] as const,
  trends: (p: AnalyticsParams & { groupBy: TrendGroupBy }) =>
    ["analytics", "trends", p] as const,
};

// Normalise so {classId: undefined} and {} share one cache entry
const normalise = (p: AnalyticsParams): AnalyticsParams => ({
  period: p.period,
  ...(p.classId ? { classId: p.classId } : {}),
  ...(p.subjectId ? { subjectId: p.subjectId } : {}),
  ...(p.chapterId ? { chapterId: p.chapterId } : {}),
});

const queryOptions = {
  staleTime: STALE_TIME,
  // Keep showing the last result while a new filter loads, instead of a skeleton flash
  placeholderData: keepPreviousData,
} as const;

export type SubjectPerformanceItem = SubjectAnalytics & {
  level: PerformanceLevel;
};

export type ChapterPerformanceItem = ChapterAnalytics & {
  level: PerformanceLevel;
};

/**
 * Performance overview: overview, subjects and trends load in parallel.
 * Changing groupBy only refetches trends.
 */
export const usePerformanceOverview = ({
  groupBy,
  ...filters
}: AnalyticsParams & { groupBy: TrendGroupBy }) => {
  const params = normalise(filters);

  const overview = useQuery({
    queryKey: analyticsKeys.overview(params),
    queryFn: () => getAnalyticsOverview(params),
    ...queryOptions,
  });
  const subjects = useQuery({
    queryKey: analyticsKeys.subjects(params),
    queryFn: () => getSubjectsAnalytics(params),
    ...queryOptions,
  });
  const trends = useQuery({
    queryKey: analyticsKeys.trends({ ...params, groupBy }),
    queryFn: () => getAnalyticsTrends({ ...params, groupBy }),
    ...queryOptions,
  });

  const subjectItems = useMemo<SubjectPerformanceItem[]>(
    () =>
      (subjects.data?.data?.subjects ?? []).map((s) => ({
        ...s,
        level: classifyPerformance(s),
      })),
    [subjects.data],
  );

  const { refetch: r1 } = overview;
  const { refetch: r2 } = subjects;
  const { refetch: r3 } = trends;
  const refetchAll = useCallback(() => Promise.all([r1(), r2(), r3()]), [r1, r2, r3]);

  return { overview, subjects, subjectItems, trends, refetchAll };
};

/** Subject details: summary, chapters and the subject's trend. */
export const useSubjectPerformance = ({
  groupBy,
  ...filters
}: AnalyticsParams & { subjectId: string; groupBy: TrendGroupBy }) => {
  const params = normalise(filters);
  const enabled = !!params.subjectId && !!params.classId;

  const overview = useQuery({
    queryKey: analyticsKeys.overview(params),
    queryFn: () => getAnalyticsOverview(params),
    enabled,
    ...queryOptions,
  });
  const chapters = useQuery({
    queryKey: analyticsKeys.chapters(params),
    queryFn: () => getChaptersAnalytics(params),
    enabled,
    ...queryOptions,
  });
  const trends = useQuery({
    queryKey: analyticsKeys.trends({ ...params, groupBy }),
    queryFn: () => getAnalyticsTrends({ ...params, groupBy }),
    enabled,
    ...queryOptions,
  });

  const chapterItems = useMemo<ChapterPerformanceItem[]>(
    () =>
      [...(chapters.data?.data?.chapters ?? [])]
        .sort((a, b) => a.chapter.order - b.chapter.order)
        .map((c) => ({ ...c, level: classifyPerformance(c) })),
    [chapters.data],
  );

  const { refetch: r1 } = overview;
  const { refetch: r2 } = chapters;
  const { refetch: r3 } = trends;
  const refetchAll = useCallback(() => Promise.all([r1(), r2(), r3()]), [r1, r2, r3]);

  return { overview, chapters, chapterItems, trends, refetchAll };
};
