import { getUnreadCount, unreadCountQueryKey } from "@/api/notifications.api";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { useAuthStore } from "@/store/authStore";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

const greeting = () => {
  const hour = new Date().getHours();

  if (hour < 5) return "Hello";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";

  return "Hello";
};

const Header = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const user = useAuthStore((state) => state.user);

  const { data: unread } = useQuery({
    queryKey: unreadCountQueryKey,
    queryFn: getUnreadCount,
    select: (res) => res?.data?.count ?? 0,
  });

  const name = user?.name?.trim() || "Student";
  const initial = name[0].toUpperCase();

  return (
    <View style={styles.header}>
      <View style={styles.userRow}>
        <View style={styles.avatar}>
          <AppText variant="cardTitle" style={styles.avatarText}>
            {initial}
          </AppText>
        </View>
        <View style={styles.userText}>
          <AppText style={styles.greeting}>{greeting()}</AppText>
          <AppText variant="title" style={styles.name} numberOfLines={1}>
            {name}
          </AppText>
        </View>
      </View>

      <View>
        <TouchableOpacity
          style={styles.bell}
          onPress={() => router.push("/notifications")}
        >
          <AppIcon name="Bell" size={20} color={colors.text} />
          {!!unread && (
            <View style={styles.badge}>
              <AppText variant="caption" style={styles.badgeText}>
                {unread > 9 ? "9+" : unread}
              </AppText>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: Spacing.md,
      marginBottom: Spacing.xxl,
    },
    userRow: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
    },
    userText: { flex: 1 },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { color: colors.onPrimary },
    greeting: { color: colors.textSecondary },
    name: { color: colors.text },
    bell: {
      width: 40,
      height: 40,
      borderRadius: Radius.full,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    badge: {
      position: "absolute",
      top: -2,
      right: -2,
      minWidth: 18,
      height: 18,
      paddingHorizontal: 4,
      borderRadius: Radius.full,
      backgroundColor: colors.error,
      alignItems: "center",
      justifyContent: "center",
    },
    badgeText: {
      color: "#fff",
      fontSize: 10,
      lineHeight: 12,
      fontWeight: "700",
    },
  });
