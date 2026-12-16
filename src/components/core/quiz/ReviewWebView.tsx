import { toHtml } from "@/components/common/RichText";
import { useTheme } from "@/theme/use-theme";
import type { QuizResultQuestion } from "@/types";
import { trimTrailingZeros } from "@/utils/numericalAnswer";
import { memo, useMemo, useState } from "react";
import { View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import {
  autoHeight,
  baseCss,
  type Colors,
  esc,
  imgTag,
  letterFor,
  optionHtml,
  page,
  parseMessage,
  questionHtml,
  webViewProps,
  webViewStyles,
} from "./webviewShell";

// Measured heights survive FlatList recycling, so scrolling back to a card
// doesn't collapse and re-grow it.
const heightCache = new Map<string, number>();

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
  .sm{font-size:14px;line-height:20px;font-weight:400;}`;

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

const buildHtml = (item: QuizResultQuestion, c: Colors) => {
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

  return page(
    css(c),
    `${questionHtml(item.question, item.imageUrl)}${
      isNumerical
        ? numericalHtml(item)
        : `<div class="label">Options:</div><div class="opts">${options}</div>`
    }${explanation}`,
    "post();",
  );
};

/** One WebView for a review card's question, options and explanation. */
const ReviewWebView = memo(function ReviewWebView({
  item,
}: {
  item: QuizResultQuestion;
}) {
  const { colors } = useTheme();
  const html = useMemo(() => buildHtml(item, colors), [item, colors]);
  const [height, setHeight] = useState(() => heightCache.get(html) ?? 0);

  const onMessage = (e: WebViewMessageEvent) => {
    const m = parseMessage<{ t: string; h?: number }>(e.nativeEvent.data);
    if (m?.t === "h" && m.h) {
      heightCache.set(html, m.h);
      setHeight(m.h);
    }
  };

  return (
    <View style={autoHeight(height)} pointerEvents="none">
      <WebView
        {...webViewProps}
        source={{ html }}
        onMessage={onMessage}
        style={webViewStyles.webview}
      />
    </View>
  );
});

export default ReviewWebView;
