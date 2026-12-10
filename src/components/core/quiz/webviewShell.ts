import { KATEX_CSS } from "@/components/common/katexCss";
import { toHtml } from "@/components/common/RichText";
import type { useTheme } from "@/theme/use-theme";
import { StyleSheet } from "react-native";
import type { WebViewProps } from "react-native-webview";

/** Shared building blocks for the quiz WebViews (attempt + review). */

export type Colors = ReturnType<typeof useTheme>["colors"];

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Base page: KaTeX, typography and the question/option layout both screens share. */
export const baseCss = (c: Colors) => `
  html,body{margin:0;padding:0;background:transparent;}
  body{color:${c.text};font-family:-apple-system,system-ui,Roboto,sans-serif;
    font-size:18px;font-weight:600;line-height:26px;-webkit-user-select:none;user-select:none;
    -webkit-tap-highlight-color:transparent;overflow:hidden;word-wrap:break-word;}
  p{margin:0 0 6px;} p:last-child{margin-bottom:0;}
  ul,ol{margin:0 0 6px;padding-left:20px;}
  .katex{font-size:1.25em;} .katex-display{margin:6px 0;overflow-x:auto;overflow-y:hidden;}
  table{border-collapse:collapse;} td,th{border:1px solid ${c.border};padding:4px 6px;}
  .q{margin-bottom:20px;}
  .qimg{width:100%;height:200px;object-fit:contain;object-position:top;border-radius:8px;
    background:${c.surface};margin-bottom:20px;display:block;}
  .label{color:${c.primary};font-size:18px;font-weight:700;}
  .opts{display:flex;flex-direction:column;gap:12px;margin-top:12px;}
  .opt{display:flex;align-items:flex-start;gap:12px;padding:12px;border-radius:12px;
    border:1px solid ${c.border};background:${c.background};font-size:17px;line-height:26px;}
  .body{flex:1;min-width:0;padding-top:4px;display:flex;flex-direction:column;gap:8px;}
  .oimg{width:70%;height:120px;object-fit:contain;border-radius:8px;background:#fff;}`;

/** Reports #c's height to RN as {t:'h',h} whenever it changes. Needs `send`. */
export const MEASURE_JS = `
    var c=document.getElementById('c'),last=0;
    function send(m){window.ReactNativeWebView.postMessage(JSON.stringify(m));}
    function post(){var h=Math.ceil(c.getBoundingClientRect().height);
      if(h!==last){last=h;send({t:'h',h:h});}}
    new ResizeObserver(post).observe(c);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(post);`;

export const page = (css: string, body: string, script: string) =>
  `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>${KATEX_CSS}</style><style>${css}</style></head>
<body><div id="c">${body}</div><script>(function(){${MEASURE_JS}${script}})();</script></body></html>`;

export const letterFor = (i: number) => String.fromCharCode(65 + i);

export const imgTag = (cls: string, url?: string | null) =>
  url ? `<img class="${cls}" decoding="async" src="${esc(url)}">` : "";

/** Question text + optional image. */
export const questionHtml = (text: string, imageUrl?: string | null) =>
  `<div class="q">${toHtml(text)}</div>${imgTag("qimg", imageUrl)}`;

/** One option row; `head`/`extra`/`tail` let each screen add its own bits. */
export const optionHtml = (o: {
  cls?: string;
  attrs?: string;
  head: string;
  text?: string | null;
  imageUrl?: string | null;
  extra?: string;
  tail?: string;
}) => `<div class="opt${o.cls ? ` ${o.cls}` : ""}"${o.attrs ?? ""}>${o.head}<div class="body">${
  o.text ? toHtml(o.text) : ""
}${imgTag("oimg", o.imageUrl)}${o.extra ?? ""}</div>${o.tail ?? ""}</div>`;

/** Parses a message posted from the page. */
export const parseMessage = <T extends { t: string }>(data: string) => {
  try {
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
};

export const webViewProps: Partial<WebViewProps> = {
  originWhitelist: ["*"],
  scrollEnabled: false,
  showsVerticalScrollIndicator: false,
  showsHorizontalScrollIndicator: false,
  javaScriptEnabled: true,
  androidLayerType: "hardware",
};

export const webViewStyles = StyleSheet.create({
  webview: { flex: 1, backgroundColor: "transparent" },
});

/** Hidden until measured, so content doesn't flash at the wrong height. */
export const autoHeight = (height: number) => ({
  height: height || 300,
  opacity: height ? 1 : 0,
});
