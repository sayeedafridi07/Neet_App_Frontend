import { hasMath, RichText } from "@/components/common/RichText";
import ProgressBar from "@/components/core/performance/ProgressBar";
import QuestionPalette from "@/components/core/quiz/QuestionPalette";
import ReviewWebView from "@/components/core/quiz/ReviewWebView";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { useQuizResult } from "@/hooks/useQuizResult";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type {
  QuizAttemptSummary,
  QuizQuestionResult,
  QuizResultOption,
  QuizResultQuestion,
} from "@/types";
import { formatPercent } from "@/utils/analytics";
import { formatTotalDuration } from "@/utils/duration";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { memo, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];
type Styles = ReturnType<typeof createStyles>;

const RESULT_LABEL: Record<QuizQuestionResult, string> = {
  CORRECT: "Correct",
  WRONG: "Incorrect",
  SKIPPED: "Skipped",
};

const resultColor = (result: QuizQuestionResult, colors: Colors) =>
  result === "CORRECT"
    ? colors.success
    : result === "WRONG"
      ? colors.error
      : colors.textMuted;

/** Correct option is always green (picked or missed); a wrong pick is red. */
const getOptionColors = (option: QuizResultOption, colors: Colors) => {
  if (option.isCorrect) {
    return {
      bg: `${colors.success}1F`,
      border: colors.success,
      text: colors.text,
      accent: colors.success,
    };
  }
  if (option.isSelected) {
    return {
      bg: `${colors.error}1F`,
      border: colors.error,
      text: colors.text,
      accent: colors.error,
    };
  }
  return {
    bg: colors.background,
    border: colors.border,
    text: colors.text,
    accent: colors.textSecondary,
  };
};

const formatMarks = (marks: number) => (marks > 0 ? `+${marks}` : `${marks}`);

const ReviewHeader = ({
  summary,
  styles,
  colors,
}: {
  summary: QuizAttemptSummary;
  styles: Styles;
  colors: Colors;
}) => {
  const score = summary.score ?? 0;
  const { totalMarks } = summary.quiz;
  const percent = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
  const accent =
    percent >= 70
      ? colors.success
      : percent >= 40
        ? colors.warning
        : colors.error;

  const stats = [
    { label: "Correct", value: summary.correctCount, color: colors.success },
    { label: "Incorrect", value: summary.wrongCount, color: colors.error },
    { label: "Skipped", value: summary.skippedCount, color: colors.textMuted },
  ];

  return (
    <View style={[styles.card, styles.header]}>
      <View style={styles.titleRow}>
        <AppText
          variant="cardTitle"
          style={[styles.flex, styles.text]}
          numberOfLines={2}
        >
          {summary.quiz.title}
        </AppText>
        <View style={[styles.pill, { backgroundColor: `${accent}1F` }]}>
          <AppText variant="caption" style={{ color: accent }}>
            {formatPercent(percent)}
          </AppText>
        </View>
      </View>

      <View style={styles.scoreRow}>
        <AppText variant="display" style={{ color: accent }}>
          {score}
        </AppText>
        <AppText variant="subtitle" style={styles.muted}>
          / {totalMarks} marks
        </AppText>
      </View>

      <ProgressBar value={percent} color={accent} height={8} />

      <View style={styles.stats}>
        {stats.map((s) => (
          <View key={s.label} style={styles.stat}>
            <View style={styles.statLabel}>
              <View style={[styles.dot, { backgroundColor: s.color }]} />
              <AppText variant="caption" style={styles.muted}>
                {s.label}
              </AppText>
            </View>
            <AppText variant="bodyMedium" style={styles.text}>
              {s.value}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.divider}>
        <AppText variant="small" style={styles.muted}>
          Time taken
        </AppText>
        <AppText variant="smallBold" style={styles.text}>
          {summary.timeTakenSeconds != null
            ? formatTotalDuration(summary.timeTakenSeconds)
            : "—"}
        </AppText>
      </View>
    </View>
  );
};

const QuestionCard = memo(function QuestionCard({
  item,
  index,
  styles,
  colors,
}: {
  item: QuizResultQuestion;
  index: number;
  styles: Styles;
  colors: Colors;
}) {
  const tint = resultColor(item.result, colors);
  const options = [...item.options].sort((a, b) => a.order - b.order);
  const hasExplanation = !!item.explanation || !!item.explanationImageUrl;
  // LaTeX anywhere → one WebView for the whole card body; else stay native.
  const useWebView =
    hasMath(item.question) ||
    item.options.some((o) => !!o.text && hasMath(o.text)) ||
    (!!item.explanation && hasMath(item.explanation));

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.qLabel}>
          <AppText variant="smallBold" style={styles.qLabelText}>
            Q{index + 1}.
          </AppText>
        </View>
        <View style={[styles.badge, { backgroundColor: `${tint}1F` }]}>
          <View style={[styles.dot, { backgroundColor: tint }]} />
          <AppText variant="caption" style={{ color: tint, fontWeight: "600" }}>
            {RESULT_LABEL[item.result]}
          </AppText>
        </View>
      </View>

      {useWebView ? (
        <ReviewWebView item={item} />
      ) : (
        <>
          <RichText
            content={item.question}
            color={colors.text}
            fontWeight="500"
            style={styles.questionText}
          />
          {!!item.imageUrl && (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.questionImage}
              contentFit="contain"
              contentPosition="top"
              cachePolicy="memory-disk"
              transition={200}
            />
          )}

          <AppText variant="smallBold" style={styles.optionsLabel}>
            Options:
          </AppText>
          <View style={styles.options}>
            {options.map((option, i) => {
              const c = getOptionColors(option, colors);
              return (
                <View
                  key={option.id}
                  style={[
                    styles.option,
                    { backgroundColor: c.bg, borderColor: c.border },
                  ]}
                >
                  <AppText variant="smallBold" style={{ color: c.accent }}>
                    {String.fromCharCode(65 + i)}.
                  </AppText>
                  <View style={styles.optionBody}>
                    {!!option.text && (
                      <RichText
                        content={option.text}
                        color={c.text}
                        fontSize={17}
                        lineHeight={26}
                      />
                    )}
                    {!!option.imageUrl && (
                      <Image
                        source={{ uri: option.imageUrl }}
                        style={styles.optionImage}
                        contentFit="contain"
                        cachePolicy="memory-disk"
                      />
                    )}
                    {option.isSelected && (
                      <AppText variant="caption" style={{ color: c.accent }}>
                        Your answer
                      </AppText>
                    )}
                  </View>
                  {option.isCorrect && (
                    <AppIcon name="CircleCheck" size={18} color={c.accent} />
                  )}
                  {option.isSelected && !option.isCorrect && (
                    <AppIcon name="CircleX" size={18} color={c.accent} />
                  )}
                </View>
              );
            })}
          </View>

          {hasExplanation && (
            <View style={styles.explanation}>
              <AppText variant="smallBold" style={styles.explanationTitle}>
                Explanation
              </AppText>
              {!!item.explanation && (
                <RichText
                  content={item.explanation}
                  color={colors.text}
                  fontSize={14}
                  lineHeight={20}
                />
              )}
              {!!item.explanationImageUrl && (
                <Image
                  source={{ uri: item.explanationImageUrl }}
                  style={styles.questionImage}
                  contentFit="contain"
                  cachePolicy="memory-disk"
                />
              )}
            </View>
          )}
        </>
      )}

      <AppText variant="small" style={styles.marks}>
        Marks awarded:{" "}
        <AppText
          variant="smallBold"
          style={{
            color:
              item.marks > 0
                ? colors.success
                : item.marks < 0
                  ? colors.error
                  : colors.text,
          }}
        >
          {formatMarks(item.marks)}
        </AppText>
      </AppText>
    </View>
  );
});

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
  const listRef = useRef<FlatList<QuizResultQuestion>>(null);

  const data = response?.data;
  const questions = useMemo(() => data?.questions ?? [], [data]);
  const statuses = useMemo(() => questions.map((q) => q.result), [questions]);

  const scrollToQuestion = (index: number) => {
    // Let the palette sheet finish closing before scrolling.
    setTimeout(() => {
      listRef.current?.scrollToIndex({
        index,
        animated: true,
        viewPosition: 0,
      });
    }, 300);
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
        <FlatList
          ref={listRef}
          data={questions}
          keyExtractor={(q) => q.id}
          ListHeaderComponent={
            <ReviewHeader
              summary={data.result}
              styles={styles}
              colors={colors}
            />
          }
          renderItem={({ item, index }) => (
            <QuestionCard
              item={item}
              index={index}
              styles={styles}
              colors={colors}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          initialNumToRender={4}
          windowSize={9}
          // Cards have variable height: jump near the target, then retry.
          onScrollToIndexFailed={(info) => {
            listRef.current?.scrollToOffset({
              offset: info.averageItemLength * info.index,
              animated: false,
            });
            setTimeout(() => {
              listRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
                viewPosition: 0,
              });
            }, 100);
          }}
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
    text: { color: colors.text },
    muted: { color: colors.textSecondary },
    paletteBtn: {
      padding: Spacing.sm,
      borderRadius: Radius.md,
      backgroundColor: colors.primary,
    },

    list: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.section,
      gap: Spacing.lg,
    },

    flex: { flex: 1 },
    card: {
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    header: { gap: Spacing.md, marginBottom: Spacing.xs },
    titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    pill: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: Radius.full,
    },
    scoreRow: { flexDirection: "row", alignItems: "baseline", gap: Spacing.sm },
    stats: { flexDirection: "row", justifyContent: "space-between" },
    stat: { gap: Spacing.xxs },
    statLabel: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
    dot: { width: 6, height: 6, borderRadius: Radius.full },
    divider: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },

    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: Spacing.lg,
    },
    qLabel: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xxs,
      borderRadius: Radius.full,
      backgroundColor: colors.background,
    },
    qLabelText: { color: colors.primary },
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xxs,
      borderRadius: Radius.full,
    },
    questionText: { color: colors.text, marginBottom: Spacing.xl },
    questionImage: {
      width: "100%",
      height: 180,
      borderRadius: Radius.sm,
      marginBottom: Spacing.lg,
      backgroundColor: colors.surface,
    },
    optionsLabel: { color: colors.primary, marginBottom: Spacing.md },
    options: { gap: Spacing.md },
    option: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: Spacing.sm,
      padding: Spacing.md,
      borderRadius: Radius.lg,
      borderWidth: 1,
    },
    optionBody: { flex: 1, gap: Spacing.xs },
    optionImage: {
      width: "70%",
      height: 110,
      borderRadius: Radius.sm,
      backgroundColor: "#FFFFFF",
    },

    explanation: {
      gap: Spacing.xs,
      marginTop: Spacing.lg,
      padding: Spacing.lg,
      borderRadius: Radius.md,
      backgroundColor: colors.background,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    explanationTitle: { color: colors.primary },
    marks: {
      color: colors.text,
      marginTop: Spacing.lg,
      textAlign: "right",
    },
  });

export default QuizReviewScreen;
