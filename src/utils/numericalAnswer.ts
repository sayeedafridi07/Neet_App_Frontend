// Numerical answers are always handled as strings — never Number()/parseFloat,
// which can change the value (e.g. float rounding).

const MAX_INT_DIGITS = 12;
const MAX_DEC_DIGITS = 6;

/** What the server accepts: optional "-", 1–12 digits, optional "." + 1–6 digits. */
export const NUMERICAL_ANSWER_RE = /^-?\d{1,12}(\.\d{1,6})?$/;

/**
 * Filters keyboard input: keeps an optional leading "-", digits and one ".",
 * and caps digits at 12 before / 6 after the point. Spaces are stripped.
 */
export const sanitizeNumericalInput = (raw: string): string => {
  const negative = raw.trimStart().startsWith("-");
  const body = raw.replace(/[^\d.]/g, "");
  const dot = body.indexOf(".");
  const intPart = (dot === -1 ? body : body.slice(0, dot)).slice(
    0,
    MAX_INT_DIGITS,
  );
  const decPart =
    dot === -1
      ? null
      : body
          .slice(dot + 1)
          .replace(/\./g, "")
          .slice(0, MAX_DEC_DIGITS);
  return `${negative ? "-" : ""}${intPart}${decPart !== null ? `.${decPart}` : ""}`;
};

/**
 * Turns the current input into what to save: a valid answer string, or null
 * for "not answered". In-progress forms are completed ("2." → "2",
 * ".5" → "0.5"); a lone "-" or "." counts as empty.
 */
export const toSavableNumericalAnswer = (input: string): string | null => {
  let v = input.trim();
  if (v.endsWith(".")) v = v.slice(0, -1);
  v = v.replace(/^(-?)\./, "$10.");
  if (v === "" || v === "-") return null;
  return NUMERICAL_ANSWER_RE.test(v) ? v : null;
};

/** "2.000000" → "2", "2.500" → "2.5", "10" → "10". */
export const trimTrailingZeros = (value: string): string =>
  value.includes(".") ? value.replace(/0+$/, "").replace(/\.$/, "") : value;
