import { getSubjectMeta } from "@/data/subjects";
import type { useTheme } from "@/theme/use-theme";
import type { PerformanceLevel } from "@/types";

type Colors = ReturnType<typeof useTheme>["colors"];

/** Accent for a performance level; neutral when there's nothing to judge. */
export const levelColor = (level: PerformanceLevel, colors: Colors) => {
  switch (level) {
    case "STRONG":
      return colors.success;
    case "AVERAGE":
      return colors.warning;
    case "NEEDS_IMPROVEMENT":
      return colors.error;
    default:
      return colors.textMuted;
  }
};

/** Brand colour for a subject slug, falling back to the app primary. */
export const subjectColor = (slug: string | undefined) =>
  getSubjectMeta(slug).color;

export const subjectIcon = (slug: string | undefined) =>
  getSubjectMeta(slug).icon;

/** Answer colours shared by the donut, legend and bar chart. */
export const answerColors = (colors: Colors) => ({
  correct: colors.success,
  wrong: colors.error,
  skipped: colors.border,
});
