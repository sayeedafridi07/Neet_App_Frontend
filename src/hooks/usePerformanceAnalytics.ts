import {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getChaptersAnalytics,
  getSubjectsAnalytics,
} from "@/api/analytics.api";
import type { AnalyticsParams, ApiResponse, TrendGroupBy } from "@/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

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

/** Return just the payload, so screens can read `query.data` directly */
const unwrap = <T,>(res: ApiResponse<T>) => res.data ?? undefined;

const queryOptions = {
  staleTime: STALE_TIME,
  // Keep showing the last result while a new filter loads, instead of a skeleton flash
  placeholderData: keepPreviousData,
} as const;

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
    select: unwrap,
    ...queryOptions,
  });
  const subjects = useQuery({
    queryKey: analyticsKeys.subjects(params),
    queryFn: () => getSubjectsAnalytics(params),
    select: unwrap,
    ...queryOptions,
  });
  const trends = useQuery({
    queryKey: analyticsKeys.trends({ ...params, groupBy }),
    queryFn: () => getAnalyticsTrends({ ...params, groupBy }),
    select: unwrap,
    ...queryOptions,
  });

  const { refetch: r1 } = overview;
  const { refetch: r2 } = subjects;
  const { refetch: r3 } = trends;
  const refetchAll = useCallback(() => Promise.all([r1(), r2(), r3()]), [r1, r2, r3]);

  return { overview, subjects, trends, refetchAll };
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
    select: unwrap,
    enabled,
    ...queryOptions,
  });
  const chapters = useQuery({
    queryKey: analyticsKeys.chapters(params),
    queryFn: () => getChaptersAnalytics(params),
    select: unwrap,
    enabled,
    ...queryOptions,
  });
  const trends = useQuery({
    queryKey: analyticsKeys.trends({ ...params, groupBy }),
    queryFn: () => getAnalyticsTrends({ ...params, groupBy }),
    select: unwrap,
    enabled,
    ...queryOptions,
  });

  const { refetch: r1 } = overview;
  const { refetch: r2 } = chapters;
  const { refetch: r3 } = trends;
  const refetchAll = useCallback(() => Promise.all([r1(), r2(), r3()]), [r1, r2, r3]);

  return { overview, chapters, trends, refetchAll };
};
