import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { SupportTicket } from "@/types";
import { CATEGORY_LABELS } from "@/utils/support";
import { StyleSheet, View } from "react-native";
import TicketStatusBadge from "./TicketStatusBadge";
import { formatDate } from "@/utils/format";

type Colors = ReturnType<typeof useTheme>["colors"];

const TicketCard = ({ ticket }: { ticket: SupportTicket }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <AppText variant="smallBold" style={styles.text}>
          {CATEGORY_LABELS[ticket.category] ?? ticket.category}
        </AppText>
        <TicketStatusBadge status={ticket.status} />
      </View>
      <AppText variant="small" style={styles.message}>
        {ticket.message}
      </AppText>
      {ticket.adminReply ? (
        <View style={styles.reply}>
          <AppText variant="smallBold" style={styles.text}>
            Support team
          </AppText>
          <AppText variant="small" style={styles.text}>
            {ticket.adminReply}
          </AppText>
        </View>
      ) : null}
      <AppText variant="caption" style={styles.date}>
        {formatDate(ticket.createdAt)}
      </AppText>
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      gap: Spacing.sm,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    top: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    text: { color: colors.text },
    message: { color: colors.textSecondary },
    date: { color: colors.textMuted },
    reply: {
      gap: Spacing.xxs,
      padding: Spacing.md,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
    },
  });

export default TicketCard;
