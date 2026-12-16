import { logout as logoutApi } from "@/api/auth.api";
import PremiumBanner from "@/components/core/premium/PremiumBanner";
import { LogoutConfirmSheet } from "@/components/core/profile/LogoutConfirmSheet";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { APP_VERSION } from "@/constants";
import { WIDE_LOGOS } from "@/constants/logos";
import { useIsPremium } from "@/hooks/useCurrentUser";
import { useAuthStore } from "@/store/authStore";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import {
  openPrivacyPolicy,
  openTerms,
  rateApp,
  shareApp,
} from "@/utils/appLinks";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState, type ComponentProps } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, View } from "react-native";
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
          key: "rate-app",
          icon: "Star",
          title: "Rate Our App",
          onPress: rateApp,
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
        <Switch
          value={item.toggle.value}
          onValueChange={item.toggle.onChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={colors.border}
        />
      ) : (
        !item.isDestructive && (
          <AppIcon name="ChevronRight" size={18} color={colors.textMuted} />
        )
      )}
    </Pressable>
  );

  const initial = user?.name?.trim()?.[0]?.toUpperCase() ?? "?";

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <AppText variant="title" style={styles.avatarText}>
              {initial}
            </AppText>
          </View>
          <AppText variant="subtitle" style={styles.name}>
            {user?.name ?? "Student"}
          </AppText>
          {user?.phone && (
            <AppText variant="small" style={styles.phone}>
              {user.phone}
            </AppText>
          )}
        </View>

        {!isPremiumUser && (
          <PremiumBanner
            title="Unlock Premium"
            description="Get audio lectures, unlimited MCQ practice and keyword revisions."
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
      paddingTop: Spacing.xl,
      paddingBottom: Spacing.section,
      gap: Spacing.xxl,
    },

    profileSection: {
      alignItems: "center",
      gap: Spacing.xs,
    },

    avatar: {
      width: 72,
      height: 72,
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.sm,
    },

    avatarText: {
      color: colors.onPrimary,
    },

    name: {
      color: colors.text,
    },

    phone: {
      color: colors.textSecondary,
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
