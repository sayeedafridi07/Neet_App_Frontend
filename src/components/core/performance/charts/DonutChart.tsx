import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, G } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface DonutSegment {
  key: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  children?: ReactNode;
}

const GAP = 3;

const Arc = ({
  length,
  circumference,
  progress,
  ...circle
}: {
  length: number;
  circumference: number;
  progress: SharedValue<number>;
  cx: number;
  cy: number;
  r: number;
  stroke: string;
  strokeWidth: number;
}) => {
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.value),
  }));

  return (
    <AnimatedCircle
      {...circle}
      fill="none"
      strokeLinecap="round"
      strokeDasharray={[length, circumference]}
      animatedProps={animatedProps}
    />
  );
};

const DonutChart = ({
  segments,
  size = 148,
  strokeWidth = 16,
  trackColor = "transparent",
  children,
}: DonutChartProps) => {
  const progress = useSharedValue(0);
  const visible = segments.filter((s) => s.value > 0);
  const total = visible.reduce((sum, s) => sum + s.value, 0);

  const r = (size - strokeWidth) / 2;
  const c = size / 2;
  const circumference = 2 * Math.PI * r;

  const gap = visible.length > 1 ? GAP + strokeWidth : 0;
  const rotationOffset = (gap / 2 / circumference) * 360;

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    });
  }, [total, progress]);

  const arcs = visible.map((s, i) => {
    const start =
      visible.slice(0, i).reduce((sum, x) => sum + x.value, 0) / total;

    return {
      ...s,
      rotation: -90 + start * 360 + rotationOffset,
      length: Math.max(0.5, (s.value / total) * circumference - gap),
    };
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={c}
          cy={c}
          r={r}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {arcs.map((a) => (
          <G key={a.key} rotation={a.rotation} origin={`${c}, ${c}`}>
            <Arc
              cx={c}
              cy={c}
              r={r}
              stroke={a.color}
              strokeWidth={strokeWidth}
              length={a.length}
              circumference={circumference}
              progress={progress}
            />
          </G>
        ))}
      </Svg>

      <View style={styles.center} pointerEvents="none">
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default DonutChart;
