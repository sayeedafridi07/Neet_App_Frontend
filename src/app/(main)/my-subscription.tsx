import { getMySubscription } from "@/api/subscription.api";
import { SkeletonCard } from "@/components/core/performance/Skeleton";
import { EmptyState } from "@/components/core/performance/StateViews";
import PremiumBanner from "@/components/core/premium/PremiumBanner";
import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { formatDate } from "@/utils/format";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const MEDAL_SIZE = 88;
const GOLD = ["#FFD66B", "#F59E0B"] as const;

export const MY_SUBSCRIPTION_KEY = ["my-subscription"];

/** The student's current subscription: plan, status and validity. */
const MySubscriptionScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: MY_SUBSCRIPTION_KEY,
    queryFn: getMySubscription,
    select: (response) => response.data ?? null,
  });
  const pullToRefresh = usePullToRefresh(refetch);

  const openPlans = () => router.push("/subscription");

  const renderContent = () => {
    if (isLoading) return <SkeletonCard height={260} />;

    if (isError && data === undefined) {
      return (
        <EmptyState
          icon="CloudAlert"
          title="Couldn't load your subscription"
          message="Check your connection and try again."
          actionLabel="Retry"
          onAction={refetch}
        />
      );
    }

    const current = data?.current;
    if (!current) {
      return (
        <PremiumBanner
          title="No active subscription"
          description="Upgrade to unlock audio lectures, unlimited MCQ practice and chapter keyterms."
          ctaLabel="View plans"
        />
      );
    }

    const isActive =
      current.status === "ACTIVE" && new Date(current.expiresAt) > new Date();
    const statusColor = isActive ? colors.success : colors.error;
    const features = current.planSnapshot.features ?? [];
    const upcoming = data?.upcoming ?? [];

    return (
      <View style={styles.sections}>
        <View style={styles.card}>
          {/* Crown medal sitting on the card's top edge */}
          <Animated.View entering={ZoomIn.springify()} style={styles.medalRing}>
            <LinearGradient
              colors={isActive ? GOLD : [colors.textMuted, colors.textMuted]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.medal}
            >
              <AppIcon
                name="Crown"
                size={38}
                color={colors.onCard}
                fill={colors.onCard}
              />
            </LinearGradient>
          </Animated.View>

          <View style={styles.hero}>
            <AppText variant="smallBold" style={styles.eyebrow}>
              PREMIUM ACCESS
            </AppText>
            <AppText variant="subtitle" style={[styles.text, styles.center]}>
              {current.planSnapshot.name}
            </AppText>
            <AppText variant="small" style={[styles.muted, styles.center]}>
              {isActive
                ? "All premium features are unlocked."
                : "Renew to unlock premium features again."}
            </AppText>
            <View
              style={[styles.badge, { backgroundColor: `${statusColor}1F` }]}
            >
              <View style={[styles.dot, { backgroundColor: statusColor }]} />
              <AppText
                variant="caption"
                style={[styles.badgeText, { color: statusColor }]}
              >
                {isActive ? "Active" : "Expired"}
              </AppText>
            </View>
          </View>

          <View style={styles.dates}>
            <View style={styles.flex}>
              <AppText variant="caption" style={styles.muted}>
                Started on
              </AppText>
              <AppText variant="smallBold" style={styles.text}>
                {formatDate(current.startsAt)}
              </AppText>
            </View>
            <View style={styles.flex}>
              <AppText variant="caption" style={styles.muted}>
                {isActive ? "Valid till" : "Ended on"}
              </AppText>
              <AppText variant="smallBold" style={styles.text}>
                {formatDate(current.expiresAt)}
              </AppText>
            </View>
          </View>

          {!isActive && (
            <AppButton onPress={openPlans} style={styles.cta}>
              Renew subscription
            </AppButton>
          )}
        </View>

        {features.length > 0 && (
          <View style={styles.section}>
            <AppText variant="cardTitle" style={styles.text}>
              What&apos;s included
            </AppText>
            {features.map((feature) => (
              <View key={feature} style={styles.feature}>
                <View style={styles.check}>
                  <AppIcon
                    name="Check"
                    size={14}
                    color={colors.primary}
                    strokeWidth={3}
                  />
                </View>
                <AppText variant="small" style={[styles.flex, styles.text]}>
                  {feature}
                </AppText>
              </View>
            ))}
          </View>
        )}

        {upcoming.length > 0 && (
          <View style={styles.section}>
            <AppText variant="cardTitle" style={styles.text}>
              Up next
            </AppText>
            {upcoming.map((item) => (
              <View key={item.id}>
                <AppText variant="smallBold" style={styles.text}>
                  {item.planSnapshot.name}
                </AppText>
                <AppText variant="caption" style={styles.muted}>
                  {formatDate(item.startsAt)} – {formatDate(item.expiresAt)}
                </AppText>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar title="My Subscription" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl {...pullToRefresh} />}
      >
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.section,
    },
    flex: { flex: 1 },
    text: { color: colors.text },
    muted: { color: colors.textSecondary },
    sections: { gap: Spacing.xxl },
    card: {
      // Room for the half of the medal above the card
      marginTop: MEDAL_SIZE / 2,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
      gap: Spacing.lg,
    },
    // Page-coloured ring, so the card border looks cut around the medal
    medalRing: {
      alignSelf: "center",
      width: MEDAL_SIZE,
      height: MEDAL_SIZE,
      marginTop: -(MEDAL_SIZE / 2 + Spacing.lg),
      padding: 6,
      borderRadius: Radius.full,
      backgroundColor: colors.background,
    },
    medal: {
      flex: 1,
      borderRadius: Radius.full,
      alignItems: "center",
      justifyContent: "center",
    },
    hero: { alignItems: "center", gap: Spacing.xs },
    center: { textAlign: "center" },
    eyebrow: { color: colors.primary, letterSpacing: 0.5 },
    // Same look as PerformanceBadge
    badge: {
      marginTop: Spacing.sm,
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xxs,
      borderRadius: Radius.full,
    },
    badgeText: { fontWeight: "600" },
    dot: { width: 6, height: 6, borderRadius: Radius.full },
    dates: {
      flexDirection: "row",
      gap: Spacing.md,
      padding: Spacing.md,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
    },
    cta: { borderRadius: Radius.full },
    section: { gap: Spacing.md },
    feature: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    check: {
      width: 24,
      height: 24,
      borderRadius: Radius.full,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary + "1A",
    },
  });

export default MySubscriptionScreen;
