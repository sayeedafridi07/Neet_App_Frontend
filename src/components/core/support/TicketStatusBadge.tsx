import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { TicketStatus } from "@/types";
import { STATUS_LABELS } from "@/utils/support";
import { StyleSheet, View } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

const statusColor = (status: TicketStatus, colors: Colors) => {
  switch (status) {
    case "OPEN":
      return colors.warning;
    case "IN_PROGRESS":
      return colors.primary;
    case "RESOLVED":
      return colors.success;
    default:
      return colors.textSecondary;
  }
};

/** Small tinted pill: Open / In progress / Resolved */
const TicketStatusBadge = ({ status }: { status: TicketStatus }) => {
  const { colors } = useTheme();
  const color = statusColor(status, colors);

  return (
    <View style={[styles.badge, { backgroundColor: `${color}1F` }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText
        variant="caption"
        style={[styles.label, { color }]}
        numberOfLines={1}
      >
        {STATUS_LABELS[status] ?? status}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: Radius.full,
    alignSelf: "flex-start",
  },
  dot: { width: 6, height: 6, borderRadius: Radius.full },
  label: { fontWeight: "600" },
});

export default TicketStatusBadge;
