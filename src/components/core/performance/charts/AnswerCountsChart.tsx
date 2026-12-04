import { useTheme } from "@/theme/use-theme";
import { formatCount } from "@/utils/analytics";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import ChartTouchLayer from "./ChartTouchLayer";
import { xScale } from "./chartGeometry";
import { answerColors } from "../performanceColors";

const PLOT = { top: 6, bottom: 4 } as const;

interface AnswerCountsChartProps {
  width: number;
  height?: number;
  data: { correctAnswers: number; wrongAnswers: number }[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

/** Stacked bars: correct (bottom) and incorrect (top) per bucket. */
const AnswerCountsChart = ({
  width,
  height = 96,
  data,
  selectedIndex,
  onSelect,
}: AnswerCountsChartProps) => {
  const { colors } = useTheme();
  const palette = answerColors(colors);
  const { xFor, indexForX, step } = xScale(width, data.length);
  const max = Math.max(1, ...data.map((d) => d.correctAnswers + d.wrongAnswers));
  const plotH = height - PLOT.top - PLOT.bottom;
  const baseline = PLOT.top + plotH;
  const barW = Math.min(16, Math.max(3, step * 0.55));
  const radius = Math.min(3, barW / 2);

  return (
    <ChartTouchLayer height={height} indexForX={indexForX} onSelect={onSelect}>
      <Svg
        width={width}
        height={height}
      >
        <SvgText x={0} y={PLOT.top + 8} fontSize={10} fill={colors.textMuted}>
          {formatCount(max)}
        </SvgText>
        <Line
          x1={xFor(0) - barW}
          x2={width}
          y1={baseline}
          y2={baseline}
          stroke={colors.border}
        />
        {data.map((d, i) => {
          const total = d.correctAnswers + d.wrongAnswers;
          if (total === 0) return null;
          const dim = selectedIndex !== null && selectedIndex !== i;
          const correctH = (d.correctAnswers / max) * plotH;
          const wrongH = (d.wrongAnswers / max) * plotH;
          const x = xFor(i) - barW / 2;
          return (
            <Rect
              key={i}
              x={x}
              y={baseline - correctH - wrongH}
              width={barW}
              height={correctH + wrongH}
              rx={radius}
              fill={palette.wrong}
              opacity={dim ? 0.35 : 1}
            />
          );
        })}
        {/* Correct drawn over the bottom of each bar */}
        {data.map((d, i) => {
          if (d.correctAnswers === 0) return null;
          const dim = selectedIndex !== null && selectedIndex !== i;
          const correctH = (d.correctAnswers / max) * plotH;
          return (
            <Rect
              key={`c${i}`}
              x={xFor(i) - barW / 2}
              y={baseline - correctH}
              width={barW}
              height={correctH}
              rx={d.wrongAnswers === 0 ? radius : 0}
              fill={palette.correct}
              opacity={dim ? 0.35 : 1}
            />
          );
        })}
      </Svg>
    </ChartTouchLayer>
  );
};

export default AnswerCountsChart;
