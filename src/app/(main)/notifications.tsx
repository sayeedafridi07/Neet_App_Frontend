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
                <View key={i} style={[styles.card, styles.cardBody]}>
                  <Skeleton width="60%" height={16} />
                  <Skeleton width="90%" height={12} />
                  <Skeleton width="70%" height={12} />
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

/** One notification: title, time, body; unread ones have a bold title. */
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
      {!n.isRead && <View style={styles.unreadDot} />}
      <View style={styles.cardBody}>
        <View style={styles.titleRow}>
          <AppText
            variant={n.isRead ? "default" : "bodyMedium"}
            numberOfLines={2}
            style={[styles.text, styles.title]}
          >
            {n.title}
          </AppText>
        </View>
        <AppText variant="small" style={styles.secondary}>
          {n.body}
        </AppText>
      </View>
      {!!n.imageUrl && (
        <Image
          source={n.imageUrl}
          placeholder={{ blurhash: "LEHV6nWB2yk8pyo0adR*.7kCMdnj" }}
          placeholderContentFit="cover"
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      )}
      {!!n.sentAt && (
        <AppText variant="caption" style={[styles.muted, styles.time]}>
          {formatRelativeTime(n.sentAt)}
        </AppText>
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
    listContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.section * 2,
      gap: Spacing.md,
    },
    list: { gap: Spacing.md },
    card: {
      gap: Spacing.md,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    unreadCard: { borderColor: colors.primary },
    unreadDot: {
      position: "absolute",
      top: Spacing.sm,
      right: Spacing.sm,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
    },
    pressed: { opacity: 0.7 },
    cardBody: { gap: Spacing.xs },
    titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
    title: { flex: 1 },
    time: { alignSelf: "flex-end" },
    image: {
      width: "100%",
      aspectRatio: 2,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
    },
  });

export default NotificationsScreen;
