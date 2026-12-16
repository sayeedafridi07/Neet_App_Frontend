import { useTheme } from "@/theme/use-theme";
import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import {
  autoHeight,
  baseCss,
  type Colors,
  esc,
  letterFor,
  optionHtml,
  page,
  parseMessage,
  questionHtml,
  webViewProps,
  webViewStyles,
} from "./webviewShell";

export type QuestionWebViewOption = {
  id: string;
  text?: string | null;
  imageUrl?: string | null;
};

type Props = {
  question: string;
  imageUrl?: string | null;
  options: QuestionWebViewOption[];
  selectedOptionId: string | null;
  onSelect: (optionId: string) => void;
  onClear: () => void;
  /** Image URLs of upcoming questions, downloaded ahead into the WebView cache. */
  preloadUrls?: string[];
};

const css = (c: Colors) => `${baseCss(c)}
  .row{display:flex;justify-content:space-between;align-items:center;}
  .clear{color:${c.error};font-size:16px;padding:8px 0 8px 8px;}
  .opt:active{opacity:.7;}
  .opt.sel{border-color:${c.primary};background:${c.surface};color:${c.primary};font-weight:600;}
  .letter{flex:none;width:25px;height:25px;border-radius:999px;border:1.5px solid ${c.border};
    display:flex;align-items:center;justify-content:center;font-weight:700;color:${c.text};}
  .opt.sel .letter{background:${c.primary};border-color:${c.primary};color:${c.onPrimary};}`;

const SCRIPT = `
    c.addEventListener('click',function(e){
      var el=e.target.closest('[data-id],.clear');
      if(!el)return;
      if(el.classList.contains('clear'))send({t:'clear'});
      else send({t:'sel',id:el.getAttribute('data-id')});
    });
    window.renderQ=function(html){c.innerHTML=html;post();};
    var seen={},keep=[];
    window.preload=function(urls){urls.forEach(function(u){
      if(seen[u])return;seen[u]=1;var i=new Image();i.src=u;keep.push(i);});};
    window.setSel=function(id){
      document.querySelectorAll('.opt').forEach(function(o){
        var on=o.getAttribute('data-id')===id;
        o.classList.toggle('sel',on);o.setAttribute('aria-checked',on);});
      var cl=document.querySelector('.clear');if(cl)cl.style.visibility=id?'visible':'hidden';
    };
    send({t:'ready'});`;

const buildBody = (p: Pick<Props, "question" | "imageUrl" | "options">) =>
  // NUMERICAL questions have no options; the answer input is native.
  p.options.length === 0
    ? questionHtml(p.question, p.imageUrl)
    : `${questionHtml(p.question, p.imageUrl)}<div class="row"><span class="label">Options:</span>
<span class="clear" style="visibility:hidden">Clear response</span></div>
<div class="opts">${p.options
    .map((o, i) =>
      optionHtml({
        attrs: ` role="radio" data-id="${esc(o.id)}"`,
        head: `<div class="letter">${letterFor(i)}</div>`,
        text: o.text,
        imageUrl: o.imageUrl,
      }),
    )
    .join("")}</div>`;

/**
 * Renders a question + its options in ONE persistent WebView. The page loads
 * once; later questions and selection changes are injected, so moving between
 * questions doesn't pay WebView start-up cost.
 */
export default function QuestionWebView({
  question,
  imageUrl,
  options,
  selectedOptionId,
  onSelect,
  onClear,
  preloadUrls,
}: Props) {
  const { colors } = useTheme();
  const ref = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState(0);

  // Shell only depends on theme; rebuilding it reloads the page.
  const shell = useMemo(() => page(css(colors), "", SCRIPT), [colors]);

  const body = useMemo(
    () => buildBody({ question, imageUrl, options }),
    [question, imageUrl, options],
  );

  // Re-render the page only when the question changes; selection changes
  // just toggle classes. lastBody resets when the shell reloads.
  const lastBody = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) {
      lastBody.current = null;
      return;
    }
    const render =
      lastBody.current !== body ? `renderQ(${JSON.stringify(body)});` : "";
    lastBody.current = body;
    ref.current?.injectJavaScript(
      `${render}setSel(${JSON.stringify(selectedOptionId)});true;`,
    );
  }, [ready, body, selectedOptionId]);

  const preloadKey = preloadUrls?.join("|") ?? "";
  useEffect(() => {
    if (!ready || !preloadKey) return;
    ref.current?.injectJavaScript(
      `preload(${JSON.stringify(preloadKey.split("|"))});true;`,
    );
  }, [ready, preloadKey]);

  const onMessage = (e: WebViewMessageEvent) => {
    const m = parseMessage<{ t: string; h?: number; id?: string }>(
      e.nativeEvent.data,
    );
    if (!m) return;
    if (m.t === "ready") setReady(true);
    else if (m.t === "h" && m.h) setHeight(m.h);
    else if (m.t === "sel" && m.id) onSelect(m.id);
    else if (m.t === "clear") onClear();
  };

  return (
    <View style={autoHeight(height)}>
      <WebView
        {...webViewProps}
        ref={ref}
        source={{ html: shell }}
        onMessage={onMessage}
        onLoadStart={() => setReady(false)}
        style={webViewStyles.webview}
      />
    </View>
  );
}
