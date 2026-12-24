import { logout as logoutApi } from "@/api/auth.api";
import { APP_CONTENT } from "@/constants/appContent";
import { queryClient } from "@/config/queryClient";
import PremiumBanner from "@/components/core/premium/PremiumBanner";
import { LogoutConfirmSheet } from "@/components/core/profile/LogoutConfirmSheet";
import AppIcon from "@/components/ui/AppIcon";
import AppSwitch from "@/components/ui/AppSwitch";
import { AppText } from "@/components/ui/AppText";
import { getAvatarUrl } from "@/components/ui/UserAvatar";
import { APP_VERSION } from "@/constants";
import { WIDE_LOGOS } from "@/constants/logos";
import { useIsPremium } from "@/hooks/useCurrentUser";
import { useAuthStore } from "@/store/authStore";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { openPrivacyPolicy, openTerms, shareApp } from "@/utils/appLinks";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useState, type ComponentProps } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

type MenuItem = {
  key: string;
  icon: ComponentProps<typeof AppIcon>["name"];
  title: string;
  isDestructive?: boolean;
  onPress?: () => void;
  /** Renders a switch instead of a chevron. */
  toggle?: { value: boolean; onChange: (value: boolean) => void };
};

type MenuSection = { key: string; title: string; items: MenuItem[] };

const ProfileScreen = () => {
  const { colors, theme, toggleTheme } = useTheme();
  const styles = createStyles(colors);
  const { user, logout } = useAuthStore((state) => state);
  const isPremiumUser = useIsPremium();
  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Light status bar icons over the full-bleed photo while this tab is shown
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      return () => setStatusBarStyle("auto");
    }, []),
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutApi();
    } catch {
      // Ignore API errors
    } finally {
      setLoggingOut(false);
      setShowLogout(false);
      logout();
      queryClient.clear();
    }
  };

  const menuSections: MenuSection[] = [
    {
      key: "account",
      title: "Account",
      items: [
        {
          key: "edit-profile",
          icon: "UserPen",
          title: "Edit Profile",
          onPress: () => router.push("/edit-profile"),
        },
        {
          key: "my-subscription",
          icon: "Crown",
          title: "My Subscription",
          onPress: () => router.push("/my-subscription"),
        },
      ],
    },
    {
      key: "preferences",
      title: "Preferences",
      items: [
        {
          key: "dark-mode",
          icon: theme === "dark" ? "Moon" : "Sun",
          title: "Dark Mode",
          toggle: { value: theme === "dark", onChange: toggleTheme },
        },
      ],
    },
    {
      key: "actions",
      title: "Actions",
      items: [
        {
          key: "terms",
          icon: "FileText",
          title: "Terms & Conditions",
          onPress: openTerms,
        },
        {
          key: "privacy-policy",
          icon: "Shield",
          title: "Privacy Policy",
          onPress: openPrivacyPolicy,
        },
        {
          key: "help-support",
          icon: "MessageCircleMore",
          title: "Help & Support",
          onPress: () => router.push("/help-support"),
        },
        {
          key: "share-app",
          icon: "Share2",
          title: "Share App",
          onPress: shareApp,
        },
        {
          key: "logout",
          icon: "LogOut",
          title: "Logout",
          isDestructive: true,
          onPress: () => setShowLogout(true),
        },
      ],
    },
  ];

  const renderMenuItem = (item: MenuItem, isLast: boolean) => (
    <Pressable
      key={item.key}
      onPress={item.toggle ? undefined : item.onPress}
      disabled={!!item.toggle}
      style={({ pressed }) => [
        styles.menuItem,
        !isLast && styles.menuItemBorder,
        pressed && styles.menuItemPressed,
      ]}
    >
      <View style={styles.menuItemLeft}>
        <AppIcon
          name={item.icon}
          size={20}
          color={item.isDestructive ? colors.error : colors.text}
        />
        <AppText
          variant="default"
          style={[
            styles.menuItemText,
            item.isDestructive && styles.destructiveText,
          ]}
        >
          {item.title}
        </AppText>
      </View>
      {item.toggle ? (
        <AppSwitch
          value={item.toggle.value}
          onValueChange={item.toggle.onChange}
        />
      ) : (
        !item.isDestructive && (
          <AppIcon name="ChevronRight" size={18} color={colors.textMuted} />
        )
      )}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <Image
            source={{ uri: getAvatarUrl(user), cacheKey: getAvatarUrl(user) }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={150}
            accessibilityLabel={user?.name ?? undefined}
          />
          {/* Keeps the status bar readable over bright photos */}
          <LinearGradient
            colors={["rgba(0, 0, 0, 0.45)", "transparent"]}
            style={styles.profileTopGradient}
          />
          <LinearGradient
            colors={["transparent", "rgba(0, 0, 0, 0.75)"]}
            style={styles.profileGradient}
          />
          <View style={styles.profileInfo}>
            <AppText variant="subtitle" style={styles.name} numberOfLines={1}>
              {user?.name}
            </AppText>
            <AppText variant="small" style={styles.phone}>
              {user?.phone}
            </AppText>
          </View>
        </View>

        {!isPremiumUser && (
          <PremiumBanner
            title="Unlock Premium"
            description={APP_CONTENT.premiumDescription}
          />
        )}

        {menuSections.map((section) => (
          <View key={section.key} style={styles.section}>
            <AppText variant="smallBold" style={styles.sectionTitle}>
              {section.title}
            </AppText>
            <View style={styles.menuSection}>
              {section.items.map((item, index) =>
                renderMenuItem(item, index === section.items.length - 1),
              )}
            </View>
          </View>
        ))}

        <View style={styles.appInfo}>
          <Image
            source={WIDE_LOGOS[theme]}
            style={styles.appLogo}
            contentFit="contain"
            tintColor={colors.textMuted}
            accessibilityLabel="Gemi"
          />
          <AppText variant="small" style={styles.version}>
            {APP_VERSION}
          </AppText>
        </View>
      </ScrollView>

      <LogoutConfirmSheet
        visible={showLogout}
        loading={loggingOut}
        onCancel={() => setShowLogout(false)}
        onConfirm={handleLogout}
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    content: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.section,
      gap: Spacing.xxl,
    },

    profileCard: {
      marginHorizontal: -Spacing.lg,
      aspectRatio: 1,
      overflow: "hidden",
      backgroundColor: colors.surface,
      justifyContent: "flex-end",
    },

    profileTopGradient: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 120,
    },

    profileGradient: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      top: "50%",
    },

    profileInfo: {
      padding: Spacing.lg,
      gap: Spacing.xs,
    },

    name: {
      color: colors.onCard,
    },

    phone: {
      color: colors.onCardMuted,
    },

    section: {
      gap: Spacing.sm,
    },

    sectionTitle: {
      color: colors.textSecondary,
      marginLeft: Spacing.xs,
    },

    menuSection: {
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },

    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
    },

    menuItemBorder: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    menuItemPressed: {
      opacity: 0.7,
    },

    menuItemLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
    },

    menuItemText: {
      color: colors.text,
    },

    appInfo: {
      alignItems: "center",
      gap: Spacing.xs,
      marginTop: Spacing.lg,
    },

    appLogo: {
      width: 120,
      aspectRatio: 2172 / 724,
      opacity: 0.7,
    },

    version: {
      color: colors.textMuted,
    },

    destructiveText: {
      color: colors.error,
    },
  });

export default ProfileScreen;
