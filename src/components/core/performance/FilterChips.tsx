import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

export interface ChipOption<T extends string> {
  label: string;
  value: T;
  count?: number;
  /** Optional dot colour shown before the label */
  color?: string;
}

interface FilterChipsProps<T extends string> {
  options: readonly ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/** Compact, horizontally scrolling single-select chips. */
const FilterChips = <T extends string>({
  options,
  value,
  onChange,
  style,
  contentStyle,
}: FilterChipsProps<T>) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={[styles.row, contentStyle]}
    >
      {options.map((ops) => {
        const selected = ops.value === value;
        return (
          <Pressable
            key={ops.value}
            onPress={() => !selected && onChange(ops.value)}
            hitSlop={{ top: 6, bottom: 6 }}
            style={({ pressed }) => [
              styles.chip,
              selected && styles.chipSelected,
              pressed && styles.pressed,
            ]}
          >
            {ops.color && (
              <View style={[styles.dot, { backgroundColor: ops.color }]} />
            )}
            <AppText
              variant="smallBold"
              style={selected ? styles.labelSelected : styles.label}
            >
              {ops.label}
            </AppText>
            {ops.count !== undefined && (
              <AppText
                variant="caption"
                style={selected ? styles.countSelected : styles.count}
              >
                {ops.count}
              </AppText>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { gap: Spacing.sm },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      height: 34,
      paddingHorizontal: Spacing.md,
      borderRadius: Radius.full,
      borderWidth: 0.5,
      borderColor: colors.primary,
    },
    chipSelected: { backgroundColor: colors.primary },
    label: { color: colors.primary },
    labelSelected: { color: colors.onPrimary },
    count: { color: colors.textMuted },
    countSelected: { color: colors.background, opacity: 0.75 },
    dot: { width: 8, height: 8, borderRadius: Radius.full },
    pressed: { opacity: 0.75 },
  });

export default FilterChips;
