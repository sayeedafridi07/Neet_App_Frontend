import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationsQueryKey,
  unreadCountQueryKey,
} from "@/api/notifications.api";
import { Skeleton } from "@/components/core/performance/Skeleton";
import {
  EmptyState,
  InlineError,
} from "@/components/core/performance/StateViews";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AppNotification } from "@/types";
import { formatRelativeTime } from "@/utils/format";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { Image } from "expo-image";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const PAGE_SIZE = 20;

/** The student's notifications, newest first (reached from the home bell). */
const NotificationsScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: notificationsQueryKey,
    queryFn: ({ pageParam }) =>
      getMyNotifications({ page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const p = lastPage?.data?.pagination;
      return p && p.page < p.totalPages ? p.page + 1 : undefined;
    },
  });

  const notifications =
    data?.pages.flatMap((p) => p?.data?.notifications ?? []) ?? [];
  const hasUnread = notifications.some((n) => !n.isRead);

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: notificationsQueryKey });
    queryClient.invalidateQueries({ queryKey: unreadCountQueryKey });
  };

  const pullToRefresh = usePullToRefresh(() =>
    Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: unreadCountQueryKey }),
    ]),
  );

  const markRead = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: refreshAll,
  });
  const markAllRead = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: refreshAll,
  });

  const openNotification = (n: AppNotification) => {
    if (!n.isRead) markRead.mutate(n.id);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar
        title="Notifications"
        rightAction={
          hasUnread ? (
            <Pressable
              onPress={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
              hitSlop={8}
            >
              <AppText variant="smallBold" style={styles.primary}>
                Mark all read
              </AppText>
            </Pressable>
          ) : null
        }
      />

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NotificationCard
            notification={item}
            onPress={() => openNotification(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={pullToRefresh.refreshing}
        onRefresh={pullToRefresh.onRefresh}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator color={colors.primary} />
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.list}>
              {Array.from({ length: 6 }, (_, i) => (
                <View key={i} style={[styles.card, styles.row]}>
                  <Skeleton width={40} height={40} radius={Radius.full} />
                  <View style={styles.cardBody}>
                    <Skeleton width="60%" height={16} />
                    <Skeleton width="90%" height={12} />
                    <Skeleton width="25%" height={10} />
                  </View>
                </View>
              ))}
            </View>
          ) : isError ? (
            <InlineError
              message="Couldn't load your notifications."
              onRetry={() => refetch()}
            />
          ) : (
            <EmptyState
              icon="BellOff"
              title="You're all caught up"
              message="Updates about new tests, lectures and offers will show up here."
            />
          )
        }
      />
    </SafeAreaView>
  );
};

/** One notification: icon, title, body, time; unread ones are highlighted. */
const NotificationCard = ({
  notification: n,
  onPress,
}: {
  notification: AppNotification;
  onPress: () => void;
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        !n.isRead && styles.unreadCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <AppIcon name="Bell" size={18} color={colors.primary} />
        </View>
        <View style={styles.cardBody}>
          <View style={styles.titleRow}>
            <AppText
              variant="bodyMedium"
              numberOfLines={2}
              style={[styles.text, styles.title]}
            >
              {n.title}
            </AppText>
            {!n.isRead && <View style={styles.dot} />}
          </View>
          <AppText variant="small" style={styles.secondary}>
            {n.body}
          </AppText>
          {!!n.sentAt && (
            <AppText variant="caption" style={styles.muted}>
              {formatRelativeTime(n.sentAt)}
            </AppText>
          )}
        </View>
      </View>
      {!!n.imageUrl && (
        <Image
          source={n.imageUrl}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      )}
    </Pressable>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    text: { color: colors.text },
    primary: { color: colors.primary },
    secondary: { color: colors.textSecondary },
    muted: { color: colors.textMuted },
    list: { gap: Spacing.md },
    listContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.section * 2,
      gap: Spacing.md,
    },
    card: {
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    unreadCard: {
      borderColor: colors.primary + "66",
      backgroundColor: colors.primary + "0D",
    },
    pressed: { backgroundColor: colors.surface },
    row: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.md },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: Radius.full,
      backgroundColor: colors.primary + "1F",
      alignItems: "center",
      justifyContent: "center",
    },
    cardBody: { flex: 1, gap: Spacing.xs },
    titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
    title: { flex: 1 },
    dot: {
      width: 8,
      height: 8,
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
    },
    image: {
      width: "100%",
      aspectRatio: 2,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
    },
  });

export default NotificationsScreen;
