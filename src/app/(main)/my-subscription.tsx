import { getMySubscription } from "@/api/subscription.api";
import { SkeletonCard } from "@/components/core/performance/Skeleton";
import { EmptyState } from "@/components/core/performance/StateViews";
import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ActiveSubscription } from "@/types";
import { formatDate } from "@/utils/format";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const DAY_MS = 24 * 60 * 60 * 1000;

export const MY_SUBSCRIPTION_KEY = ["my-subscription"];

/** Days left and how much of the period is used (0–1). */
const getProgress = ({ startsAt, expiresAt }: ActiveSubscription) => {
  const start = new Date(startsAt).getTime();
  const end = new Date(expiresAt).getTime();
  const now = Date.now();
  const daysLeft = Math.max(0, Math.ceil((end - now) / DAY_MS));
  const used =
    end > start ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 1;
  return { daysLeft, used };
};

/** The student's current subscription: plan, status and validity. */
const MySubscriptionScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: MY_SUBSCRIPTION_KEY,
    queryFn: getMySubscription,
    select: (response) => response.data?.subscription ?? null,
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

    if (!data) {
      return (
        <EmptyState
          icon="Crown"
          title="No active subscription"
          message="Upgrade to unlock audio lectures, unlimited MCQ practice and keyword revisions."
          actionLabel="View plans"
          onAction={openPlans}
        />
      );
    }

    const isActive = data.status === "active";
    const { daysLeft, used } = getProgress(data);
    const statusColor = isActive ? colors.success : colors.error;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.crown}>
            <AppIcon name="Crown" size={24} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <AppText variant="cardTitle" style={styles.text} numberOfLines={2}>
              {data.planName}
            </AppText>
            <View style={styles.statusRow}>
              <View style={[styles.dot, { backgroundColor: statusColor }]} />
              <AppText variant="smallBold" style={{ color: statusColor }}>
                {data.status[0].toUpperCase() + data.status.slice(1)}
              </AppText>
            </View>
          </View>
        </View>

        {isActive && (
          <View style={styles.progressSection}>
            <AppText variant="bodyMedium" style={styles.text}>
              {daysLeft === 0
                ? "Expires today"
                : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`}
            </AppText>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(1 - used) * 100}%` }]} />
            </View>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.row}>
          <AppText variant="small" style={styles.muted}>
            Started on
          </AppText>
          <AppText variant="smallBold" style={styles.text}>
            {formatDate(data.startsAt)}
          </AppText>
        </View>
        <View style={styles.row}>
          <AppText variant="small" style={styles.muted}>
            {isActive ? "Valid till" : "Ended on"}
          </AppText>
          <AppText variant="smallBold" style={styles.text}>
            {formatDate(data.expiresAt)}
          </AppText>
        </View>

        {!isActive && (
          <AppButton size="large" onPress={openPlans} style={styles.cta}>
            Renew subscription
          </AppButton>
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
    card: {
      padding: Spacing.lg,
      borderRadius: Radius.xl,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      gap: Spacing.md,
    },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    crown: {
      width: 48,
      height: 48,
      borderRadius: Radius.full,
      backgroundColor: colors.primary + "1A",
      alignItems: "center",
      justifyContent: "center",
    },
    statusRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      marginTop: Spacing.xxs,
    },
    dot: { width: 8, height: 8, borderRadius: Radius.full },
    progressSection: { gap: Spacing.sm, marginTop: Spacing.sm },
    track: {
      height: 8,
      borderRadius: Radius.full,
      backgroundColor: colors.border,
      overflow: "hidden",
    },
    fill: {
      height: "100%",
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: Spacing.xs,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    cta: { marginTop: Spacing.sm },
  });

export default MySubscriptionScreen;
