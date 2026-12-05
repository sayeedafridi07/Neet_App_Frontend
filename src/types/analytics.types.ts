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

/** GET /analytics/chapters — one row per practised chapter */
export interface ChapterAnalytics extends AnswerBreakdown {
  chapterId: string;
  chapterName: string;
  completedAttempts: number;
  totalQuestions: number;
  attemptedQuestions: number;
  /** null when nothing answered */
  accuracy: number | null;
}

/** GET /analytics/trends — one row per bucket */
export interface TrendPoint extends AnalyticsOverview {
  /** ISO date of the bucket start */
  date: string;
}
