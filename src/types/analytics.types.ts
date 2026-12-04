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
  correct: number;
  wrong: number;
  skipped: number;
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
  answers: AnswerBreakdown;
  /** correct + wrong */
  questionsAttempted: number;
  /** null when questionsAttempted is 0 */
  accuracy: number | null;
  /** Submitted practice attempts, repeats included */
  attemptsCompleted: number;
  /** Distinct practice sets with at least one submitted attempt */
  setsCompleted: number;
  marksObtained: number;
  maxMarks: number;
  /** null when maxMarks is 0 */
  scorePercentage: number | null;
  lastPracticedAt: string | null;
}

export interface AnalyticsSubjectRef {
  id: string;
  name: string;
  slug: string;
}

export interface SubjectAnalytics {
  subject: AnalyticsSubjectRef;
  answers: AnswerBreakdown;
  questionsAttempted: number;
  accuracy: number | null;
  attemptsCompleted: number;
  setsCompleted: number;
  /** Optional backend classification; the client falls back to thresholds */
  performance?: PerformanceLevel | null;
}

/** GET /analytics/subjects */
export interface SubjectsAnalyticsData {
  subjects: SubjectAnalytics[];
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
  performance?: PerformanceLevel | null;
}

/** GET /analytics/chapters — every chapter of the subject + class, started or not */
export interface ChaptersAnalyticsData {
  subject: AnalyticsSubjectRef;
  chapters: ChapterAnalytics[];
}

export interface TrendPoint {
  /** ISO date of the bucket start */
  date: string;
  correct: number;
  wrong: number;
  /** null when nothing was answered in this bucket — draw a gap, not 0 */
  accuracy: number | null;
}

export interface TrendSeries {
  /** "overall" or a subject id */
  key: string;
  subject: AnalyticsSubjectRef | null;
  points: TrendPoint[];
}

/** GET /analytics/trends — overall series plus one per subject (or just the requested subject) */
export interface TrendsData {
  groupBy: TrendGroupBy;
  series: TrendSeries[];
}
