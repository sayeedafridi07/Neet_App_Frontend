import { getMyTickets, myTicketsQueryKey } from "@/api/support.api";
import { SkeletonCard } from "@/components/core/performance/Skeleton";
import { EmptyState } from "@/components/core/performance/StateViews";
import TicketCard from "@/components/core/support/TicketCard";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { SupportTicket } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

/** The student's support tickets, as ordered by the backend (reached from Help & Support). */
const MyTicketsScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: myTicketsQueryKey,
    queryFn: getMyTickets,
    select: (response) => response.data,
  });
  const pullToRefresh = usePullToRefresh(refetch);

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.list}>
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} height={110} />
          ))}
        </View>
      );
    }
    if (isError && !data) {
      return (
        <EmptyState
          icon="CloudAlert"
          title="Couldn't load your tickets"
          message="Check your connection and try again."
          actionLabel="Retry"
          onAction={refetch}
        />
      );
    }
    return (
      <EmptyState
        icon="Inbox"
        title="No tickets yet"
        message="Messages you send to our support team will show up here with their status and replies."
        actionLabel="Send a message"
        onAction={() => router.back()}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar title="My Tickets" />
      <FlatList<SupportTicket>
        data={data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TicketCard ticket={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText variant="small" style={styles.subtitle}>
              Track the status of your requests and replies from our team.
            </AppText>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl {...pullToRefresh} />}
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.section * 2,
    },
    header: { paddingTop: Spacing.sm, marginBottom: Spacing.lg },
    subtitle: { color: colors.textSecondary },
    list: { gap: Spacing.md },
    separator: { height: Spacing.md },
  });

export default MyTicketsScreen;
