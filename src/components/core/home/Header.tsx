import { getUnreadCount, unreadCountQueryKey } from "@/api/notifications.api";
import { WIDE_LOGOS } from "@/constants/logos";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { useAuthStore } from "@/store/authStore";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { DrawerActions } from "expo-router/react-navigation";
import { router, useNavigation } from "expo-router";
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
  const { colors, theme } = useTheme();
  const styles = createStyles(colors);
  const user = useAuthStore((state) => state.user);
  const navigation = useNavigation();

  const { data: unread } = useQuery({
    queryKey: unreadCountQueryKey,
    queryFn: getUnreadCount,
    select: (res) => res?.data?.count ?? 0,
  });

  const name = user?.name?.trim() || "Student";

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.bell}
          activeOpacity={0.7}
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        >
          <AppIcon
            name="Menu"
            size={22}
            strokeWidth={2.5}
            color={colors.primary}
          />
        </TouchableOpacity>

        <Image
          source={WIDE_LOGOS[theme]}
          style={styles.logo}
          contentFit="contain"
          contentPosition="center"
        />

        <View>
          <TouchableOpacity
            style={styles.bell}
            activeOpacity={0.7}
            onPress={() => router.push("/notifications")}
          >
            <AppIcon
              name="Bell"
              size={22}
              strokeWidth={2.5}
              color={colors.primary}
            />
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

      <View style={styles.userText}>
        <AppText variant="subtitle" style={styles.name} numberOfLines={1}>
          {greeting()}, {name.split(" ")[0]}!
        </AppText>
        <AppText style={styles.greeting}>
          What would you like to study today?
        </AppText>
      </View>
    </View>
  );
};

export default Header;

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    wrapper: {
      gap: Spacing.md,
      marginTop: Spacing.sm,
      marginBottom: Spacing.lg,
    },
    logo: {
      height: 52,
      aspectRatio: 2172 / 724,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    userText: { gap: Spacing.xs },
    greeting: { color: colors.textSecondary },
    name: { color: colors.text },
    bell: {
      width: 44,
      height: 44,
      borderRadius: Radius.full,
      backgroundColor: colors.primary + "20",
      alignItems: "center",
      justifyContent: "center",
    },
    badge: {
      position: "absolute",
      top: -4,
      right: -4,
      minWidth: 20,
      height: 20,
      paddingHorizontal: 5,
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
      borderWidth: 2,
      borderColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
    badgeText: {
      color: colors.onPrimary,
      fontSize: 10,
      lineHeight: 12,
      fontWeight: "700",
    },
  });
