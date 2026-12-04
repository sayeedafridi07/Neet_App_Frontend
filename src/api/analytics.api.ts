import type {
  AnalyticsOverview,
  AnalyticsParams,
  ApiResponse,
  ChaptersAnalyticsData,
  SubjectsAnalyticsData,
  TrendGroupBy,
  TrendParams,
  TrendsData,
} from "@/types";
import { apiConnector } from "./apiConnector";
import { analyticsEndpoints } from "./apis";

const { OVERVIEW_API, SUBJECTS_API, CHAPTERS_API, TRENDS_API } =
  analyticsEndpoints;

// Drop undefined so they don't reach the query string
const toQuery = (params: object) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== ""),
  );

const get = async <T>(url: string, params: object): Promise<ApiResponse<T>> => {
  const { data } = await apiConnector({
    method: "GET",
    url,
    params: toQuery(params),
  });
  return data;
};

// ─── Backend response shapes ────────────────────────────────────────────────
// The backend returns flat counters; the UI types (src/types/analytics.types.ts)
// are richer. The adapters below map one onto the other and fill fields the
// backend doesn't send yet with neutral fallbacks.

interface RawCounts {
  attemptedQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  skippedAnswers: number;
  accuracy: number | null;
}

interface RawOverview extends RawCounts {
  completedAttempts: number;
  totalQuestions: number;
  totalScore: number;
}

interface RawSubject extends RawCounts {
  subjectId: string;
  subjectName: string;
}

interface RawChapter extends RawCounts {
  chapterId: string;
  chapterName: string;
  completedAttempts: number;
  totalQuestions: number;
}

interface RawTrendRow extends RawCounts {
  date: string;
  completedAttempts: number;
  totalQuestions: number;
  totalScore: number;
}

const answersOf = (r: Partial<RawCounts> | null | undefined) => ({
  correct: r?.correctAnswers ?? 0,
  wrong: r?.wrongAnswers ?? 0,
  skipped: r?.skippedAnswers ?? 0,
});

const slugOf = (name: string) => name.trim().toLowerCase().replace(/\s+/g, "-");

const DEFAULT_GROUP_BY: Record<AnalyticsParams["period"], TrendGroupBy> = {
  "7d": "day",
  "30d": "day",
  "90d": "week",
  all: "month",
};

const mapData = <Raw, T>(
  res: ApiResponse<Raw>,
  fn: (raw: Raw | null | undefined) => T,
): ApiResponse<T> => ({ ...res, data: fn(res?.data) }) as ApiResponse<T>;

// ─── Endpoints ──────────────────────────────────────────────────────────────

export const getAnalyticsOverview = async (
  params: AnalyticsParams,
): Promise<ApiResponse<AnalyticsOverview>> =>
  mapData(await get<RawOverview>(OVERVIEW_API, params), (r) => ({
    answers: answersOf(r),
    questionsAttempted: r?.attemptedQuestions ?? 0,
    accuracy: r?.accuracy ?? null,
    attemptsCompleted: r?.completedAttempts ?? 0,
    // Not sent yet: distinct sets, max marks, last practice date
    setsCompleted: r?.completedAttempts ?? 0,
    marksObtained: r?.totalScore ?? 0,
    maxMarks: 0,
    scorePercentage: null,
    lastPracticedAt: null,
  }));

export const getSubjectsAnalytics = async (
  params: AnalyticsParams,
): Promise<ApiResponse<SubjectsAnalyticsData>> =>
  mapData(await get<RawSubject[]>(SUBJECTS_API, params), (rows) => ({
    subjects: (rows ?? []).map((r) => ({
      subject: {
        id: r.subjectId,
        name: r.subjectName,
        slug: slugOf(r.subjectName),
      },
      answers: answersOf(r),
      questionsAttempted: r.attemptedQuestions ?? 0,
      accuracy: r.accuracy ?? null,
      attemptsCompleted: 0,
      setsCompleted: 0,
      performance: null,
    })),
  }));

/** Requires subjectId and classId */
export const getChaptersAnalytics = async (
  params: AnalyticsParams,
): Promise<ApiResponse<ChaptersAnalyticsData>> =>
  mapData(await get<RawChapter[]>(CHAPTERS_API, params), (rows) => ({
    // Not sent by the backend; the screen falls back to its route params
    subject: { id: params.subjectId ?? "", name: "", slug: "" },
    chapters: (rows ?? []).map((r, index) => ({
      chapter: { id: r.chapterId, name: r.chapterName, order: index },
      answers: answersOf(r),
      questionsAttempted: r.attemptedQuestions ?? 0,
      accuracy: r.accuracy ?? null,
      // Not sent yet: question-bank size and set totals, so no coverage
      uniqueQuestionsAnswered: r.totalQuestions ?? 0,
      totalQuestions: 0,
      coverage: 0,
      attemptsCompleted: r.completedAttempts ?? 0,
      setsCompleted: r.completedAttempts ?? 0,
      totalSets: 0,
      performance: null,
    })),
  }));

/** The backend returns one overall series (no per-subject breakdown yet) */
export const getAnalyticsTrends = async (
  params: TrendParams,
): Promise<ApiResponse<TrendsData>> =>
  mapData(await get<RawTrendRow[]>(TRENDS_API, params), (rows) => ({
    groupBy: params.groupBy ?? DEFAULT_GROUP_BY[params.period],
    series: [
      {
        key: "overall",
        subject: null,
        points: (rows ?? []).map((r) => ({
          date: r.date,
          correct: r.correctAnswers ?? 0,
          wrong: r.wrongAnswers ?? 0,
          accuracy: r.accuracy ?? null,
        })),
      },
    ],
  }));
