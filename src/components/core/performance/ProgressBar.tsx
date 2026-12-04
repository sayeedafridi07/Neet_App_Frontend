import { Radius } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { clampPercent } from "@/utils/analytics";
import { useEffect } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type Colors = ReturnType<typeof useTheme>["colors"];

interface ProgressBarProps {
  /** 0–100 */
  value: number | null;
  color?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

/** Thin animated horizontal bar. A null value renders an empty track. */
const ProgressBar = ({ value, color, height = 6, style }: ProgressBarProps) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const target = clampPercent(value);
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(target, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
  }, [target, width]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${width.value}%` }));

  return (
    <View style={[styles.track, { height }, style]}>
      <Animated.View
        style={[
          styles.fill,
          color ? { backgroundColor: color } : null,
          fillStyle,
        ]}
      />
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    track: {
      width: "100%",
      borderRadius: Radius.full,
      overflow: "hidden",
      backgroundColor: colors.border,
    },
    fill: {
      height: "100%",
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
    },
  });

export default ProgressBar;
