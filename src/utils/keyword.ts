// Shorter keywords get bigger text; long ones shrink so more fits in the box
export const getKeywordTitleSize = (title: string) => {
  const len = title.length;
  const fontSize =
    len <= 20 ? 34 : len <= 60 ? 28 : len <= 120 ? 24 : len <= 250 ? 20 : 17;
  return { fontSize, lineHeight: Math.round(fontSize * 1.35) };
};

// Fisher–Yates, on a copy so the original order stays intact
export const shuffle = <T>(items: readonly T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
