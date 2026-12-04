import { AppText } from "@/components/ui/AppText";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

const SectionHeader = ({
  title,
  subtitle,
  right,
  style,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={[styles.row, style]}>
      <View style={styles.text}>
        <AppText variant="cardTitle" style={styles.title}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="small" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    text: { flex: 1, gap: Spacing.xxs },
    title: { color: colors.text },
    subtitle: { color: colors.textSecondary },
  });

export default SectionHeader;
