import { toHtml } from "@/components/common/RichText";
import { useTheme } from "@/theme/use-theme";
import type {
  QuizAttemptSummary,
  QuizQuestionResult,
  QuizResultQuestion,
} from "@/types";
import { formatPercent } from "@/utils/analytics";
import { formatTotalDuration } from "@/utils/duration";
import { trimTrailingZeros } from "@/utils/numericalAnswer";
import { forwardRef, memo, useImperativeHandle, useMemo, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import {
  baseCss,
  type Colors,
  esc,
  imgTag,
  letterFor,
  optionHtml,
  page,
  questionHtml,
  webViewProps,
  webViewStyles,
} from "./webviewShell";

const css = (c: Colors) => `${baseCss(c)}
  .opt.ok{background:${c.success};border-color:${c.success};color:${c.onPrimary};}
  .opt.bad{background:${c.error};border-color:${c.error};color:${c.onPrimary};}
  .mine{font-size:12px;line-height:16px;}
  .icon{font-weight:700;width:18px;text-align:center;}
  .exp{margin-top:16px;padding:16px;border-radius:12px;background:${c.surface};
    border-left:4px solid ${c.primary};display:flex;flex-direction:column;gap:4px;}
  .num{display:flex;flex-direction:column;gap:12px;margin-top:12px;}
  .num .opt{justify-content:space-between;}
  .num .val{font-weight:700;}
  .sm{font-size:14px;line-height:20px;font-weight:400;}
  html,body{overflow-y:auto;overflow-x:hidden;}
  body{padding:8px 16px 48px;box-sizing:border-box;}
  .card{padding:16px;border-radius:16px;border:1px solid ${c.border};border-bottom-width:4px;
    margin-bottom:16px;content-visibility:auto;contain-intrinsic-size:auto 600px;}
  .muted{color:${c.textSecondary};}
  .cap{font-size:12px;line-height:16px;font-weight:500;}
  .row{display:flex;align-items:center;justify-content:space-between;gap:12px;}
  .pill{padding:4px 8px;border-radius:999px;font-size:12px;line-height:16px;font-weight:600;}
  .title{flex:1;font-size:18px;line-height:24px;font-weight:700;}
  .score{display:flex;align-items:baseline;gap:8px;margin:12px 0;}
  .score b{font-size:36px;line-height:44px;}
  .bar{height:8px;border-radius:999px;background:${c.border};overflow:hidden;}
  .bar>div{height:100%;border-radius:999px;}
  .stats{display:flex;justify-content:space-between;margin-top:12px;}
  .stat{display:flex;flex-direction:column;gap:2px;font-size:16px;}
  .dot{display:inline-block;width:6px;height:6px;border-radius:999px;margin-right:4px;vertical-align:middle;}
  .div{margin-top:12px;padding-top:12px;border-top:1px solid ${c.border};font-size:14px;}
  .qn{color:${c.primary};background:${c.background};font-size:14px;font-weight:700;
    padding:2px 8px;border-radius:999px;}
  .qhead{margin-bottom:16px;}
  .marks{margin-top:16px;text-align:right;font-size:14px;font-weight:400;}
  .marks b{font-weight:700;}`;

const RESULT_LABEL: Record<QuizQuestionResult, string> = {
  CORRECT: "Correct",
  WRONG: "Incorrect",
  SKIPPED: "Skipped",
};

const resultColor = (r: QuizQuestionResult, c: Colors) =>
  r === "CORRECT" ? c.success : r === "WRONG" ? c.error : c.textMuted;

const headerHtml = (s: QuizAttemptSummary, c: Colors) => {
  const score = s.score ?? 0;
  const total = s.quiz.totalMarks;
  const percent = total > 0 ? (score / total) * 100 : 0;
  const accent =
    percent >= 70 ? c.success : percent >= 40 ? c.warning : c.error;
  const stat = (label: string, value: number, color: string) =>
    `<div class="stat"><span class="cap muted"><i class="dot" style="background:${color}"></i>${label}</span><b>${value}</b></div>`;
  return `<div class="card" style="content-visibility:visible">
<div class="row"><div class="title">${esc(s.quiz.title)}</div>
<span class="pill" style="background:${accent}1F;color:${accent}">${esc(formatPercent(percent))}</span></div>
<div class="score"><b style="color:${accent}">${score}</b><span class="muted">/ ${total} marks</span></div>
<div class="bar"><div style="width:${Math.max(0, Math.min(100, percent))}%;background:${accent}"></div></div>
<div class="stats">${stat("Correct", s.correctCount, c.success)}${stat("Incorrect", s.wrongCount, c.error)}${stat("Skipped", s.skippedCount, c.textMuted)}</div>
<div class="row div"><span class="muted" style="font-weight:400">Time taken</span><b>${
    s.timeTakenSeconds != null ? esc(formatTotalDuration(s.timeTakenSeconds)) : "—"
  }</b></div></div>`;
};


const numericalHtml = (item: QuizResultQuestion) => {
  const mine = item.numericalAnswer;
  const mineCls =
    item.result === "CORRECT" ? "ok" : item.result === "WRONG" ? "bad" : "";
  const icon =
    item.result === "CORRECT" ? "✓" : item.result === "WRONG" ? "✕" : "";
  const correct = item.correctNumericalAnswer
    ? trimTrailingZeros(item.correctNumericalAnswer)
    : "—";
  const tol = item.numericalTolerance
    ? trimTrailingZeros(item.numericalTolerance)
    : "0";
  const correctText = tol === "0" ? correct : `${correct} ± ${tol}`;

  return `<div class="num">
<div class="opt ${mineCls}"><div class="body"><div class="mine">Your answer</div>
<div class="val">${mine ? esc(mine) : "Not answered"}</div></div>${
    icon ? `<span class="icon">${icon}</span>` : ""
  }</div>
<div class="opt ok"><div class="body"><div class="mine">Correct answer</div>
<div class="val">${esc(correctText)}</div></div></div></div>`;
};

const questionBody = (item: QuizResultQuestion, c: Colors) => {
  const isNumerical = item.type === "NUMERICAL";
  const options = [...item.options]
    .sort((a, b) => a.order - b.order)
    .map((o, i) => {
      const icon = o.isCorrect ? "✓" : o.isSelected ? "✕" : "";
      return optionHtml({
        cls: o.isCorrect ? "ok" : o.isSelected ? "bad" : "",
        head: `<b>${letterFor(i)}.</b>`,
        text: o.text,
        imageUrl: o.imageUrl,
        extra: o.isSelected ? `<div class="mine">Your answer</div>` : "",
        tail: icon ? `<span class="icon">${icon}</span>` : "",
      });
    })
    .join("");

  const explanation =
    item.explanation || item.explanationImageUrl
      ? `<div class="exp"><div class="label">Explanation</div>${
          item.explanation
            ? `<div class="sm">${toHtml(item.explanation)}</div>`
            : ""
        }${imgTag("qimg", item.explanationImageUrl)}</div>`
      : "";

  return `${questionHtml(item.question, item.imageUrl)}${
      isNumerical
        ? numericalHtml(item)
        : `<div class="label">Options:</div><div class="opts">${options}</div>`
    }${explanation}`;
};

const cardHtml = (item: QuizResultQuestion, i: number, c: Colors) => {
  const tint = resultColor(item.result, c);
  const marksColor =
    item.marks > 0 ? c.success : item.marks < 0 ? c.error : c.text;
  const marks = item.marks > 0 ? `+${item.marks}` : `${item.marks}`;
  return `<div class="card" id="q${i}">
<div class="row qhead"><span class="qn">Q${i + 1}.</span>
<span class="pill" style="background:${tint}1F;color:${tint}"><i class="dot" style="background:${tint}"></i>${RESULT_LABEL[item.result]}</span></div>
${questionBody(item, c)}
<div class="marks">Marks awarded: <b style="color:${marksColor}">${marks}</b></div></div>`;
};

// KaTeX fonts come from a CDN; show fallback glyphs instead of hiding text while they load.
const buildHtml = (
  summary: QuizAttemptSummary,
  questions: QuizResultQuestion[],
  c: Colors,
) =>
  page(
    css(c),
    headerHtml(summary, c) + questions.map((q, i) => cardHtml(q, i, c)).join(""),
    "",
  )
    .replace(/font-display:block/g, "font-display:swap")
    .replace(/<img /g, '<img loading="lazy" ');

export type ReviewWebViewHandle = { scrollToQuestion: (index: number) => void };

/** The whole review (summary + every question) in a single WebView. */
const ReviewWebView = memo(
  forwardRef<
    ReviewWebViewHandle,
    { summary: QuizAttemptSummary; questions: QuizResultQuestion[] }
  >(function ReviewWebView({ summary, questions }, ref) {
    const { colors } = useTheme();
    const webRef = useRef<WebView>(null);
    const [loaded, setLoaded] = useState(false);
    const html = useMemo(
      () => buildHtml(summary, questions, colors),
      [summary, questions, colors],
    );

    useImperativeHandle(ref, () => ({
      scrollToQuestion: (index) => {
        webRef.current?.injectJavaScript(
          `(function(){var e=document.getElementById('q${index}');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});})();true;`,
        );
      },
    }));

    return (
      <View style={styles.flex}>
        <WebView
          ref={webRef}
          {...webViewProps}
          androidLayerType="none"
          scrollEnabled
          showsVerticalScrollIndicator={false}
          source={{ html }}
          onLoadEnd={() => setLoaded(true)}
          style={[webViewStyles.webview, { opacity: loaded ? 1 : 0 }]}
        />
        {!loaded && (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        )}
      </View>
    );
  }),
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loader: { position: "absolute", top: 32, alignSelf: "center" },
});

export default ReviewWebView;
