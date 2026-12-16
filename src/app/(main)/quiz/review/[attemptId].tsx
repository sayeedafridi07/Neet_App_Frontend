import QuestionPalette from "@/components/core/quiz/QuestionPalette";
import ReviewWebView, {
  type ReviewWebViewHandle,
} from "@/components/core/quiz/ReviewWebView";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { useQuizResult } from "@/hooks/useQuizResult";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const QuizReviewScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuizResult(attemptId);
  const [showPalette, setShowPalette] = useState(false);
  const reviewRef = useRef<ReviewWebViewHandle>(null);

  const data = response?.data;
  const questions = useMemo(() => data?.questions ?? [], [data]);
  const statuses = useMemo(() => questions.map((q) => q.result), [questions]);

  const scrollToQuestion = (index: number) => {
    // Let the palette sheet finish closing before scrolling.
    setTimeout(() => reviewRef.current?.scrollToQuestion(index), 300);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar
        title="Review Answers"
        rightAction={
          data ? (
            <Pressable
              onPress={() => setShowPalette(true)}
              style={styles.paletteBtn}
              hitSlop={6}
            >
              <AppIcon name="LayoutGrid" size={20} color={colors.onPrimary} />
            </Pressable>
          ) : null
        }
      />

      {!data ? (
        isLoading ? (
          <ActivityIndicator color={colors.primary} style={styles.empty} />
        ) : (
          <Pressable onPress={() => refetch()} style={styles.empty}>
            <AppText variant="small" style={styles.muted}>
              {isError
                ? "Couldn't load answers. Tap to retry."
                : "Nothing to review."}
            </AppText>
          </Pressable>
        )
      ) : (
        <ReviewWebView
          ref={reviewRef}
          summary={data.result}
          questions={questions}
        />
      )}

      <QuestionPalette
        visible={showPalette}
        onClose={() => setShowPalette(false)}
        statuses={statuses}
        currentIndex={-1}
        onSelect={scrollToQuestion}
        mode="review"
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    empty: { alignSelf: "center", marginTop: Spacing.xl },
    muted: { color: colors.textSecondary },
    paletteBtn: {
      padding: Spacing.sm,
      borderRadius: Radius.md,
      backgroundColor: colors.primary,
    },
  });

export default QuizReviewScreen;
