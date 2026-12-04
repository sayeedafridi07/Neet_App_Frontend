import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { useEffect } from "react";
import {
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

type Colors = ReturnType<typeof useTheme>["colors"];

interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Pulsing placeholder block. */
export const Skeleton = ({
  width = "100%",
  height = 16,
  radius = Radius.sm,
  style,
}: SkeletonProps) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.45, { duration: 800 }), -1, true);

    return () => cancelAnimation(opacity);
  }, [opacity]);

  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        styles.block,
        { width, height, borderRadius: radius },
        animated,
        style,
      ]}
    />
  );
};

/** Card-shaped skeleton matching the analytics cards. */
export const SkeletonCard = ({
  height = 120,
  style,
}: {
  height?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={[styles.card, { minHeight: height }, style]}>
      <Skeleton width="40%" height={12} />
      <Skeleton width="60%" height={24} />
      <Skeleton width="85%" height={8} radius={Radius.full} />
    </View>
  );
};

/** Whole-screen placeholder for the overview and subject screens. */
export const PerformanceSkeleton = ({
  variant,
}: {
  variant: "overview" | "subject";
}) => (
  <View style={layout.screen}>
    {variant === "overview" ? (
      <>
        <View style={layout.row}>
          <SkeletonCard style={layout.flex} />
          <SkeletonCard style={layout.flex} />
        </View>
        <View style={layout.row}>
          <SkeletonCard style={layout.flex} />
          <SkeletonCard style={layout.flex} />
        </View>
        <SkeletonCard height={200} />
        <SkeletonCard height={240} />
        <SkeletonCard height={88} />
        <SkeletonCard height={88} />
      </>
    ) : (
      <>
        <SkeletonCard height={180} />
        <SkeletonCard height={240} />
        <Skeleton width="50%" height={20} />
        <SkeletonCard height={150} />
        <SkeletonCard height={150} />
      </>
    )}
  </View>
);

const layout = StyleSheet.create({
  screen: { gap: Spacing.md },
  row: { flexDirection: "row", gap: Spacing.md },
  flex: { flex: 1 },
});

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    block: { backgroundColor: colors.border },
    card: {
      borderRadius: Radius.lg,
      padding: Spacing.lg,
      gap: Spacing.md,
      justifyContent: "center",
      backgroundColor: colors.surface,
    },
  });
