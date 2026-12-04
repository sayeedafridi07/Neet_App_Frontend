// Student performance analytics — GET /analytics/*
//
// Metric definitions (backend is the source of truth; the client only
// derives these when a field is missing):
//   accuracy           = correct / (correct + wrong) × 100   (null when nothing answered)
//   questionsAttempted = correct + wrong
//   coverage           = distinct answered questions / total available questions × 100
//   scorePercentage    = marks obtained / max possible marks × 100
// Repeat attempts count toward accuracy and questionsAttempted, never coverage.

export type AnalyticsPeriod = "7d" | "30d" | "90d" | "all";

export type TrendGroupBy = "day" | "week" | "month";

export type PerformanceLevel =
  | "STRONG"
  | "AVERAGE"
  | "NEEDS_IMPROVEMENT"
  | "INSUFFICIENT_DATA"
  | "NOT_STARTED";

export interface AnswerBreakdown {
  correctAnswers: number;
  wrongAnswers: number;
  skippedAnswers: number;
}

export interface AnalyticsParams {
  period: AnalyticsPeriod;
  /** Omit for all classes */
  classId?: string;
  subjectId?: string;
  chapterId?: string;
}

export interface TrendParams extends AnalyticsParams {
  groupBy: TrendGroupBy;
}

/** GET /analytics/overview */
export interface AnalyticsOverview {
  completedAttempts: number;
  totalQuestions: number;
  attemptedQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  skippedAnswers: number;
  /** null when nothing answered */
  accuracy: number | null;
  totalScore: number;
}

export interface AnalyticsSubjectRef {
  id: string;
  name: string;
  slug: string;
}

/** GET /analytics/subjects — one row per subject */
export interface SubjectAnalytics {
  subjectId: string;
  subjectName: string;
  attemptedQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  skippedAnswers: number;
  /** null when nothing answered */
  accuracy: number | null;
}

export interface ChapterAnalytics {
  chapter: { id: string; name: string; order: number };
  answers: AnswerBreakdown;
  questionsAttempted: number;
  accuracy: number | null;
  /** Distinct questions answered from the current question bank */
  uniqueQuestionsAnswered: number;
  totalQuestions: number;
  coverage: number;
  attemptsCompleted: number;
  setsCompleted: number;
  totalSets: number;
}

/** GET /analytics/chapters — every chapter of the subject + class, started or not */
export interface ChaptersAnalyticsData {
  subject: AnalyticsSubjectRef;
  chapters: ChapterAnalytics[];
}

/** GET /analytics/trends — one row per bucket */
export interface TrendPoint extends AnalyticsOverview {
  /** ISO date of the bucket start */
  date: string;
}

// ─── Raw backend responses ──────────────────────────────────────────────────
// The backend returns flat counters; usePerformanceAnalytics maps them onto
// the UI types above.

export interface RawAnalyticsCounts {
  attemptedQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  skippedAnswers: number;
  accuracy: number | null;
}

export interface RawChapterAnalytics extends RawAnalyticsCounts {
  chapterId: string;
  chapterName: string;
  completedAttempts: number;
  totalQuestions: number;
}
