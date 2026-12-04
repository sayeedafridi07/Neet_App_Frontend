/** Shared x-geometry so the accuracy line and the count bars line up. */
export const CHART_PADDING = { left: 32, right: 12 } as const;

export const xScale = (width: number, count: number) => {
  const inner = Math.max(0, width - CHART_PADDING.left - CHART_PADDING.right);
  const step = count > 1 ? inner / (count - 1) : 0;
  const xFor = (i: number) =>
    count > 1 ? CHART_PADDING.left + i * step : CHART_PADDING.left + inner / 2;
  const indexForX = (x: number) =>
    count > 1
      ? Math.min(count - 1, Math.max(0, Math.round((x - CHART_PADDING.left) / step)))
      : 0;
  return { xFor, indexForX, step: count > 1 ? step : inner };
};

/** Indexes to label on the x axis (≤ max labels, always first and last). */
export const tickIndexes = (count: number, max = 5) => {
  if (count <= max) return [...Array(count).keys()];
  const every = (count - 1) / (max - 1);
  return [...Array(max).keys()].map((k) => Math.round(k * every));
};

type Pt = { x: number; y: number };

/** Monotone cubic path (no overshoot above 100% / below 0%). */
export const monotonePath = (pts: Pt[]) => {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0].x},${pts[0].y}`;
  const n = pts.length;
  const dx = pts.slice(1).map((p, i) => p.x - pts[i].x);
  const slope = pts.slice(1).map((p, i) => (p.y - pts[i].y) / dx[i]);
  const m = pts.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    const a = slope[i - 1];
    const b = slope[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${pts[i].x + h},${pts[i].y + m[i] * h} ${pts[i + 1].x - h},${
      pts[i + 1].y - m[i + 1] * h
    } ${pts[i + 1].x},${pts[i + 1].y}`;
  }
  return d;
};

/** Split values into runs of consecutive non-null points (gaps break the line). */
export const runsOf = <T,>(values: (T | null)[]) => {
  const runs: { index: number; value: T }[][] = [];
  let current: { index: number; value: T }[] = [];
  values.forEach((v, index) => {
    if (v === null) {
      if (current.length) runs.push(current);
      current = [];
    } else current.push({ index, value: v });
  });
  if (current.length) runs.push(current);
  return runs;
};
