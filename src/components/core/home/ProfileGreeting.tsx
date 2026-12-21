import { AppText } from "@/components/ui/AppText";
import { getAvatarUrl } from "@/components/ui/UserAvatar";
import { useAuthStore } from "@/store/authStore";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

const greeting = () => {
  const hour = new Date().getHours();

  if (hour < 5) return "Hello";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";

  return "Hello";
};

const ProfileGreeting = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const user = useAuthStore((state) => state.user);

  const name = user?.name?.trim().split(/\s+/)[0] || "Student";
  const avatarUrl = getAvatarUrl(user);

  return (
    <View style={styles.profile}>
      <Image
        source={{ uri: avatarUrl, cacheKey: avatarUrl }}
        style={styles.avatar}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={150}
        accessibilityLabel={user?.name ?? undefined}
      />
      <View style={styles.profileText}>
        <AppText variant="small" style={styles.greeting}>
          {greeting()}
        </AppText>
        <AppText variant="subtitle" style={styles.name} numberOfLines={1}>
          {name}
        </AppText>
      </View>
    </View>
  );
};

export default ProfileGreeting;

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    profile: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      marginBottom: Spacing.xxl,
    },
    avatar: {
      width: 56,
      height: 56,
      flexShrink: 0,
      aspectRatio: 1,
      borderRadius: Radius.full,
      backgroundColor: colors.primary + "20",
    },
    profileText: { flex: 1, gap: 2 },
    greeting: { color: colors.textSecondary },
    name: { color: colors.text },
  });
