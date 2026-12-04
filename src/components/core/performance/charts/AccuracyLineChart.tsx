import { useTheme } from "@/theme/use-theme";
import { useEffect } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import ChartTouchLayer from "./ChartTouchLayer";
import { monotonePath, runsOf, tickIndexes, xScale } from "./chartGeometry";

const PLOT = { top: 8, bottom: 24 } as const;
const GRID = [0, 50, 100];

interface AccuracyLineChartProps {
  width: number;
  height?: number;
  /** 0–100, null for buckets with no answers (drawn as a gap) */
  values: (number | null)[];
  labels: string[];
  color: string;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

const AccuracyLineChart = ({
  width,
  height = 168,
  values,
  labels,
  color,
  selectedIndex,
  onSelect,
}: AccuracyLineChartProps) => {
  const { colors } = useTheme();
  const opacity = useSharedValue(0);

  // Fade the line in whenever the data set changes
  const signature = values.join(",");
  useEffect(() => {
    opacity.value = 0;
    opacity.value = withTiming(1, { duration: 450 });
  }, [signature, opacity]);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const { xFor, indexForX } = xScale(width, values.length);
  const plotH = height - PLOT.top - PLOT.bottom;
  const yFor = (v: number) => PLOT.top + plotH * (1 - v / 100);
  const baseline = yFor(0);

  const runs = runsOf(values).map((run) =>
    run.map(({ index, value }) => ({ index, x: xFor(index), y: yFor(value) })),
  );
  const showDots = values.length <= 31;
  const gradientId = `acc-fill-${color.replace("#", "")}`;
  const selected =
    selectedIndex !== null && selectedIndex < values.length
      ? selectedIndex
      : null;
  const selectedValue = selected !== null ? values[selected] : null;

  return (
    <ChartTouchLayer height={height} indexForX={indexForX} onSelect={onSelect}>
      <Animated.View style={fade}>
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0.18} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </LinearGradient>
          </Defs>

          {GRID.map((g) => (
            <Line
              key={g}
              x1={xFor(0) - 4}
              x2={width}
              y1={yFor(g)}
              y2={yFor(g)}
              stroke={colors.border}
              strokeWidth={1}
              strokeDasharray={g === 0 ? undefined : [3, 4]}
            />
          ))}
          {GRID.map((g) => (
            <SvgText
              key={`l${g}`}
              x={0}
              y={yFor(g) + 4}
              fontSize={10}
              fill={colors.textMuted}
            >
              {g === 100 ? "100%" : String(g)}
            </SvgText>
          ))}

          {selected !== null && (
            <Line
              x1={xFor(selected)}
              x2={xFor(selected)}
              y1={PLOT.top}
              y2={baseline}
              stroke={colors.textMuted}
              strokeWidth={1}
            />
          )}

          {runs.map((run) => {
            const line = monotonePath(run);
            return (
              <Path
                key={`a${run[0].index}`}
                d={
                  run.length > 1
                    ? `${line} L${run[run.length - 1].x},${baseline} L${run[0].x},${baseline} Z`
                    : ""
                }
                fill={`url(#${gradientId})`}
              />
            );
          })}
          {runs.map((run) =>
            run.length > 1 ? (
              <Path
                key={`l${run[0].index}`}
                d={monotonePath(run)}
                stroke={color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            ) : null,
          )}
          {runs
            .flat()
            .map((p) =>
              showDots || runs.find((r) => r.length === 1 && r[0] === p) ? (
                <Circle
                  key={`d${p.index}`}
                  cx={p.x}
                  cy={p.y}
                  r={3}
                  fill={colors.surface}
                  stroke={color}
                  strokeWidth={2}
                />
              ) : null,
            )}

          {selected !== null && selectedValue !== null && (
            <>
              <Circle
                cx={xFor(selected)}
                cy={yFor(selectedValue)}
                r={9}
                fill={color}
                opacity={0.2}
              />
              <Circle
                cx={xFor(selected)}
                cy={yFor(selectedValue)}
                r={5}
                fill={color}
                stroke={colors.surface}
                strokeWidth={2}
              />
            </>
          )}

          {tickIndexes(labels.length).map((i) => (
            <SvgText
              key={`x${i}`}
              x={xFor(i)}
              y={height - 6}
              fontSize={10}
              fill={colors.textMuted}
              textAnchor={
                i === 0 && labels.length > 1
                  ? "start"
                  : i === labels.length - 1 && labels.length > 1
                    ? "end"
                    : "middle"
              }
            >
              {labels[i]}
            </SvgText>
          ))}
        </Svg>
      </Animated.View>
    </ChartTouchLayer>
  );
};

export default AccuracyLineChart;
