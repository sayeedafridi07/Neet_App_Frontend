import type {
  AnalyticsPeriod,
  AnswerBreakdown,
  PerformanceLevel,
  TrendGroupBy,
} from "@/types";

// ─── Thresholds ─────────────────────────────────────────────────────────────

export const PERFORMANCE_THRESHOLDS = {
  strong: 80,
  average: 50,
  /** Fewer answered questions than this is too little to judge */
  minAnswered: 20,
} as const;

/**
 * Nothing answered → Not Started; < 20 answered → Insufficient Data;
 * then accuracy ≥ 80 Strong, ≥ 50 Average, else Needs Improvement.
 */
export const classifyPerformance = ({
  accuracy,
  attemptedQuestions,
  completedAttempts = 0,
}: {
  accuracy: number | null;
  attemptedQuestions: number;
  completedAttempts?: number;
}): PerformanceLevel => {
  if (completedAttempts === 0 && attemptedQuestions === 0) return "NOT_STARTED";
  if (
    accuracy === null ||
    attemptedQuestions < PERFORMANCE_THRESHOLDS.minAnswered
  )
    return "INSUFFICIENT_DATA";
  if (accuracy >= PERFORMANCE_THRESHOLDS.strong) return "STRONG";
  if (accuracy >= PERFORMANCE_THRESHOLDS.average) return "AVERAGE";
  return "NEEDS_IMPROVEMENT";
};

export const PERFORMANCE_LABELS: Record<PerformanceLevel, string> = {
  STRONG: "Strong",
  AVERAGE: "Average",
  NEEDS_IMPROVEMENT: "Needs Improvement",
  INSUFFICIENT_DATA: "Insufficient Data",
  NOT_STARTED: "Not Started",
};

// ─── Metrics ────────────────────────────────────────────────────────────────

export const computeAccuracy = ({
  correctAnswers,
  wrongAnswers,
}: Pick<AnswerBreakdown, "correctAnswers" | "wrongAnswers">) =>
  correctAnswers + wrongAnswers > 0
    ? (correctAnswers / (correctAnswers + wrongAnswers)) * 100
    : null;

export const percentOf = (part: number, total: number) =>
  total > 0 ? (part / total) * 100 : 0;

// ─── Formatting ─────────────────────────────────────────────────────────────

const numberFormat = new Intl.NumberFormat("en-IN");
const percentFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 1,
});

/** 1000 → "1,000" */
export const formatCount = (n: number) => numberFormat.format(n);

/** 83.333 → "83.3%", null → "—" */
export const formatPercent = (value: number | null | undefined) =>
  value === null || value === undefined || Number.isNaN(value)
    ? "—"
    : `${percentFormat.format(value)}%`;

export const clampPercent = (v: number | null | undefined) =>
  Math.min(100, Math.max(0, v ?? 0));

// ─── Filters ────────────────────────────────────────────────────────────────

export const PERIOD_OPTIONS: { label: string; value: AnalyticsPeriod }[] = [
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "90 Days", value: "90d" },
  { label: "All Time", value: "all" },
];

export const GROUP_BY_LABELS: Record<TrendGroupBy, string> = {
  day: "Daily",
  week: "Weekly",
  month: "Monthly",
};

/** Groupings that give a readable number of points for a period; first is the default. */
export const GROUP_BY_FOR_PERIOD: Record<AnalyticsPeriod, TrendGroupBy[]> = {
  "7d": ["day"],
  "30d": ["day", "week"],
  "90d": ["week", "day", "month"],
  all: ["month", "week"],
};

/** Keep the student's grouping when the new period supports it. */
export const resolveGroupBy = (
  period: AnalyticsPeriod,
  preferred: TrendGroupBy | undefined,
) => {
  const allowed = GROUP_BY_FOR_PERIOD[period];
  return preferred && allowed.includes(preferred) ? preferred : allowed[0];
};

/** Short axis label for a trend bucket */
export const formatBucketLabel = (iso: string, groupBy: TrendGroupBy) => {
  const d = new Date(iso);
  if (groupBy === "month")
    return d.toLocaleDateString("en-IN", { month: "short" });
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

/** Long tooltip label for a trend bucket */
export const formatBucketTitle = (iso: string, groupBy: TrendGroupBy) => {
  const d = new Date(iso);
  if (groupBy === "month")
    return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  if (groupBy === "week")
    return `Week of ${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};
