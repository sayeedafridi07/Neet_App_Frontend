import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import UserAvatar from "@/components/ui/UserAvatar";
import { FontSizeInfoSheet } from "./FontSizeInfoSheet";
import { WIDE_LOGOS } from "@/constants/logos";
import { useAuthStore } from "@/store/authStore";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { shareApp } from "@/utils/appLinks";
import { Image } from "expo-image";
import { Href, router } from "expo-router";
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
} from "expo-router/drawer";
import { ComponentProps, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];
type IconName = ComponentProps<typeof AppIcon>["name"];

const ITEMS: {
  icon: IconName;
  title: string;
  href?: Href;
  action?: () => void;
}[] = [
  { icon: "ChartSpline", title: "Performance", href: "/analysis" },
  { icon: "ClipboardCheck", title: "Test Series", href: "/test-series" },
  { icon: "Crown", title: "My Subscription", href: "/my-subscription" },
  { icon: "MessageCircleMore", title: "Help & Support", href: "/help-support" },
  { icon: "Share2", title: "Share App", action: shareApp },
  { icon: "ALargeSmall", title: "Font Size" },
];

const DrawerContent = ({ navigation }: DrawerContentComponentProps) => {
  const { colors, theme } = useTheme();
  const styles = createStyles(colors);
  const user = useAuthStore((state) => state.user);
  const name = user?.name?.trim() || "Student";
  const [fontInfoOpen, setFontInfoOpen] = useState(false);

  const go = (href?: Href, action?: () => void) => {
    navigation.closeDrawer();
    if (href) router.navigate(href);
    else action?.();
  };

  return (
    <DrawerContentScrollView contentContainerStyle={styles.container}>
      <Pressable
        onPress={() => go("/profile")}
        style={({ pressed }) => [styles.profile, pressed && styles.dim]}
      >
        <UserAvatar user={user} size={52} />
        <View style={styles.flex}>
          <AppText variant="cardTitle" style={styles.name} numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="caption" style={styles.muted}>
            View profile
          </AppText>
        </View>
      </Pressable>

      <View style={styles.divider} />

      {ITEMS.map((item) => (
        <Pressable
          key={item.title}
          onPress={() =>
            item.title === "Font Size"
              ? (navigation.closeDrawer(), setFontInfoOpen(true))
              : go(item.href, item.action)
          }
          style={({ pressed }) => [styles.item, pressed && styles.dim]}
        >
          <AppIcon name={item.icon} size={24} color={colors.text} />
          <AppText variant="bodyMedium" style={styles.itemText}>
            {item.title}
          </AppText>
        </Pressable>
      ))}

      <View style={styles.appInfo}>
        <Image
          source={WIDE_LOGOS[theme]}
          style={styles.appLogo}
          contentFit="contain"
          tintColor={colors.textMuted}
          accessibilityLabel="Gemi"
        />
      </View>

      <FontSizeInfoSheet
        visible={fontInfoOpen}
        onClose={() => setFontInfoOpen(false)}
      />
    </DrawerContentScrollView>
  );
};

export default DrawerContent;

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flexGrow: 1, paddingHorizontal: Spacing.lg },
    flex: { flex: 1 },
    dim: { opacity: 0.6 },
    profile: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      paddingVertical: Spacing.lg,
    },
    name: {
      color: colors.text,
    },
    muted: { color: colors.textSecondary, marginTop: 2 },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginBottom: Spacing.sm,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.lg,
      paddingVertical: 14,
    },
    itemText: {
      color: colors.text,
    },
    // marginTop "auto" pins the footer to the bottom of the drawer
    appInfo: {
      marginTop: "auto",
      alignItems: "center",
      paddingTop: Spacing.xl,
      paddingBottom: Spacing.lg,
    },
    appLogo: {
      width: 120,
      aspectRatio: 2172 / 724,
      opacity: 0.7,
    },
  });
