import { getSubjects } from "@/api/subjects.api";
import Header from "@/components/core/home/Header";
import SubjectCard, {
  SubjectCardSkeleton,
} from "@/components/core/home/SubjectCard";
import { AppText } from "@/components/ui/AppText";
import { toSubject } from "@/data/subjects";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import notifee from "@notifee/react-native";
import { useQuery } from "@tanstack/react-query";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const HomeScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["subjects"],
    queryFn: getSubjects,
  });
  const pullToRefresh = usePullToRefresh(refetch);
  const subjects = (response?.data?.subjects ?? []).map(toSubject);

  async function onDisplayNotification() {
    // Request permissions (required for iOS)
    await notifee.requestPermission();

    // Create a channel (required for Android)
    const channelId = await notifee.createChannel({
      id: "default",
      name: "Default Channel",
    });

    // Display a notification
    await notifee.displayNotification({
      title: "Notification Title",
      body: "Main body content of the notification",
      android: {
        channelId,
        smallIcon: "notification_icon", // optional, defaults to 'ic_launcher'.
        // pressAction is needed if you want the notification to open the app when pressed
        pressAction: {
          id: "default",
        },
      },
    });
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl {...pullToRefresh} />}
      >
        <Header />

        <AppText
          onPress={() => onDisplayNotification()}
          variant="subtitle"
          style={styles.sectionTitle}
        >
          Your subjects
        </AppText>

        {isLoading ? (
          <View style={styles.list}>
            {[0, 1, 2].map((i) => (
              <SubjectCardSkeleton key={i} />
            ))}
          </View>
        ) : subjects.length === 0 ? (
          <Pressable onPress={() => refetch()} style={styles.empty}>
            <AppText variant="small" style={styles.emptyText}>
              {isError
                ? "Couldn't load subjects. Tap to retry."
                : "No subjects available yet."}
            </AppText>
          </Pressable>
        ) : (
          <View style={styles.list}>
            {subjects.map((s) => (
              <SubjectCard key={s.slug} subject={s} />
            ))}
          </View>
        )}
      </ScrollView>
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
    sectionTitle: {
      color: colors.text,
      marginBottom: Spacing.lg,
    },
    list: { gap: Spacing.lg },
    empty: { alignItems: "center", marginTop: Spacing.xl },
    emptyText: { color: colors.textSecondary },
  });

export default HomeScreen;
