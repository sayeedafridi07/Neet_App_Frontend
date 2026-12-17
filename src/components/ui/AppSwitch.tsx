import { useTheme } from "@/theme/use-theme";
import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type Orientation = "horizontal" | "vertical";

interface AppSwitchProps {
  value: boolean;
  onValueChange?: (value: boolean) => void;
  orientation?: Orientation;
  disabled?: boolean;
}

const H_WIDTH = 56;
const H_HEIGHT = 30;
const V_WIDTH = 32;
const V_HEIGHT = 52;
const THUMB = 24;
const INSET = 3;

export default function AppSwitch({
  value,
  onValueChange,
  orientation = "horizontal",
  disabled,
}: AppSwitchProps) {
  const { colors } = useTheme();
  const isHorizontal = orientation === "horizontal";
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(value ? 1 : 0, { duration: 250 });
  }, [value, progress]);

  const travel = (isHorizontal ? H_WIDTH : V_HEIGHT) - THUMB - INSET * 2 - 2;

  const thumbStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.border, colors.primary],
    ),
    transform: isHorizontal
      ? [{ translateX: progress.value * travel }]
      : [{ translateY: (1 - progress.value) * travel }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [colors.textSecondary, colors.onPrimary],
    ),
  }));

  return (
    <Pressable
      onPress={() => onValueChange?.(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      hitSlop={8}
      style={[
        isHorizontal ? styles.trackHorizontal : styles.trackVertical,
        {
          backgroundColor: value ? `${colors.primary}26` : colors.background,
          borderColor: value ? "transparent" : colors.border,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <Animated.View
        style={[styles.thumb, { shadowColor: colors.shadow }, thumbStyle]}
      >
        <Animated.Text numberOfLines={1} style={[styles.text, textStyle]}>
          {value ? "On" : "Off"}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trackHorizontal: {
    width: H_WIDTH,
    height: H_HEIGHT,
    borderRadius: H_HEIGHT / 2,
    borderWidth: 1,
    padding: INSET,
    justifyContent: "center",
  },
  trackVertical: {
    width: V_WIDTH,
    height: V_HEIGHT,
    borderRadius: V_WIDTH / 2,
    borderWidth: 1,
    padding: INSET,
    alignItems: "center",
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
