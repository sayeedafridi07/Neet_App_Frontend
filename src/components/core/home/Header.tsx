import { getUnreadCount, unreadCountQueryKey } from "@/api/notifications.api";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { WIDE_LOGOS } from "@/constants/logos";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router, useNavigation } from "expo-router";
import { DrawerActions } from "expo-router/react-navigation";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const Header = () => {
  const { colors, theme } = useTheme();
  const styles = createStyles(colors);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const { data: unread } = useQuery({
    queryKey: unreadCountQueryKey,
    queryFn: getUnreadCount,
    select: (res) => res?.data?.count ?? 0,
  });

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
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
    </View>
  );
};

export default Header;

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    wrapper: {
      backgroundColor: colors.primary + "14",
    },
    header: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.md,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    logo: {
      height: 56,
      aspectRatio: 2172 / 724,
    },
    bell: {
      width: 44,
      height: 44,
      borderRadius: Radius.full,
      backgroundColor: colors.background,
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
