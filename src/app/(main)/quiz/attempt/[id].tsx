import { saveQuizAnswer, submitQuizAttempt } from "@/api/quizAttempts.api";
import QuestionPalette from "@/components/core/quiz/QuestionPalette";
import QuestionWebView from "@/components/core/quiz/QuestionWebView";
import QuizTimer from "@/components/core/quiz/QuizTimer";
import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import {
  QUIZ_ANSWER_STATUS,
  type QuizAnswerStatus,
  type QuizAttemptAnswer,
  type QuizPaletteStatus,
  type StartQuizAttemptData,
} from "@/types";
import {
  sanitizeNumericalInput,
  toSavableNumericalAnswer,
} from "@/utils/numericalAnswer";
import { showToast } from "@/utils/toast";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const isMarked = (status?: QuizAnswerStatus) =>
  status === QUIZ_ANSWER_STATUS.MARKED ||
  status === QUIZ_ANSWER_STATUS.MARKED_AND_ANSWERED;

/** Same rule the backend uses to derive status from a save. */
const statusFor = (answered: boolean, marked: boolean): QuizAnswerStatus => {
  if (marked) {
    return answered
      ? QUIZ_ANSWER_STATUS.MARKED_AND_ANSWERED
      : QUIZ_ANSWER_STATUS.MARKED;
  }
  return answered
    ? QUIZ_ANSWER_STATUS.ANSWERED
    : QUIZ_ANSWER_STATUS.NOT_ANSWERED;
};

const isAnswered = (a: QuizAttemptAnswer) =>
  !!a.selectedOptionId || !!a.numericalAnswer;

/** Debounce for saving typed numerical answers. */
const NUMERICAL_SAVE_DELAY_MS = 500;

const errorMessage = (error: unknown, fallback: string) =>
  (isAxiosError(error) && error.response?.data?.message) || fallback;

const parse = (data?: string): Partial<StartQuizAttemptData> => {
  try {
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

const QuizAttemptScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);
  const queryClient = useQueryClient();
  const { id: attemptId, data } = useLocalSearchParams<{
    id: string;
    data: string;
  }>();

  // Parsed once — params don't change while on this screen.
  const [{ attempt, quiz, questions = [], answers: serverAnswers = [] }] =
    useState(() => parse(data));
  // Server's remainingSeconds anchored to when we received it, so a wrong
  // device clock can't shorten or extend the exam.
  const [deadline] = useState(() =>
    attempt ? Date.now() + attempt.remainingSeconds * 1000 : 0,
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAttemptAnswer[]>(() =>
    questions.map(
      (q, i) =>
        serverAnswers.find((a) => a.questionId === q.id) ?? {
          questionId: q.id,
          questionOrder: i + 1,
          selectedOptionId: null,
          numericalAnswer: null,
          status: QUIZ_ANSWER_STATUS.NOT_ANSWERED,
        },
    ),
  );
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const [showPalette, setShowPalette] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sheet, setSheet] = useState<"submit" | "exit" | null>(null);

  // Text in each numerical input, by question id. Kept apart from `answers`
  // (what the server has) so a failed save never wipes what was typed.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const draftsRef = useRef(drafts);

  const scrollRef = useRef<ScrollView>(null);
  // Latest answers (kept in step by saveAnswer) for async code (debounce timer, flush) that outlives renders.
  const answersRef = useRef(answers);
  // Saves run one at a time so an older value can't land after a newer one.
  const saveChain = useRef<Promise<void>>(Promise.resolve());
  const pendingNumerical = useRef<{
    index: number;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);

  const title = quiz?.title ?? "Quiz";
  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentIndex];

  const paletteStatuses: QuizPaletteStatus[] = answers.map((a, i) =>
    a.status === QUIZ_ANSWER_STATUS.NOT_ANSWERED && !visited.has(i)
      ? "NOT_VISITED"
      : a.status,
  );

  const setAnswerAt = (index: number, value: QuizAttemptAnswer) =>
    setAnswers((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });

  const isNumericalAt = (index: number) =>
    questions[index]?.type === "NUMERICAL";

  /**
   * Saves question `index`. `value` is the option id (MCQ) or the numerical
   * answer string (NUMERICAL); null clears it.
   */
  const saveAnswer = (index: number, value: string | null, marked: boolean) => {
    const numerical = isNumericalAt(index);
    const prevAnswer = answersRef.current[index];
    const nextAnswer: QuizAttemptAnswer = {
      ...prevAnswer,
      ...(numerical
        ? { numericalAnswer: value }
        : { selectedOptionId: value }),
      status: statusFor(!!value, marked),
    };
    // Nothing changed — skip the request.
    if (
      prevAnswer.status === nextAnswer.status &&
      prevAnswer.selectedOptionId === nextAnswer.selectedOptionId &&
      (prevAnswer.numericalAnswer ?? null) ===
        (nextAnswer.numericalAnswer ?? null)
    ) {
      return saveChain.current;
    }

    // Optimistic UI update
    setAnswerAt(index, nextAnswer);
    answersRef.current = answersRef.current.map((a, i) =>
      i === index ? nextAnswer : a,
    );

    saveChain.current = saveChain.current.then(async () => {
      try {
        await saveQuizAnswer(attemptId, {
          questionId: prevAnswer.questionId,
          markedForReview: marked,
          ...(numerical
            ? { numericalAnswer: value }
            : { selectedOptionId: value }),
        });
      } catch (e) {
        // Roll back so the palette matches what's saved. Typed numerical
        // text stays in `drafts` so the student can correct it.
        setAnswerAt(index, prevAnswer);
        answersRef.current = answersRef.current.map((a, i) =>
          i === index ? prevAnswer : a,
        );
        showToast({
          type: "error",
          message: errorMessage(e, "Check your connection and try again."),
        });
      }
    });
    return saveChain.current;
  };

  /** Saves a debounced numerical answer now, then waits for all saves. */
  const flushPendingSaves = () => {
    const pending = pendingNumerical.current;
    if (pending) {
      clearTimeout(pending.timer);
      pendingNumerical.current = null;
      const q = questions[pending.index];
      const answer = answersRef.current[pending.index];
      saveAnswer(
        pending.index,
        toSavableNumericalAnswer(draftsRef.current[q.id] ?? ""),
        isMarked(answer.status),
      );
    }
    return saveChain.current;
  };

  const numericalTextAt = (index: number) => {
    const q = questions[index];
    return draftsRef.current[q.id] ?? answers[index]?.numericalAnswer ?? "";
  };

  const handleNumericalChange = (text: string) => {
    const index = currentIndex;
    const value = sanitizeNumericalInput(text);
    const next = { ...draftsRef.current, [questions[index].id]: value };
    draftsRef.current = next;
    setDrafts(next);

    if (pendingNumerical.current) clearTimeout(pendingNumerical.current.timer);
    pendingNumerical.current = {
      index,
      timer: setTimeout(flushPendingSaves, NUMERICAL_SAVE_DELAY_MS),
    };
  };

  // Don't fire a save after leaving the screen.
  useEffect(
    () => () => {
      if (pendingNumerical.current) clearTimeout(pendingNumerical.current.timer);
    },
    [],
  );

  const goTo = (index: number) => {
    if (index < 0 || index >= questions.length) return;
    flushPendingSaves();
    setVisited((prev) => new Set(prev).add(index));
    setCurrentIndex(index);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleSelectOption = (optionId: string) => {
    // Tapping the selected option again clears it.
    const next = currentAnswer.selectedOptionId === optionId ? null : optionId;
    saveAnswer(currentIndex, next, isMarked(currentAnswer.status));
  };

  const currentValue = () =>
    isNumericalAt(currentIndex)
      ? toSavableNumericalAnswer(numericalTextAt(currentIndex))
      : currentAnswer.selectedOptionId;

  const handleMarkForReview = () => {
    if (pendingNumerical.current?.index === currentIndex) {
      clearTimeout(pendingNumerical.current.timer);
      pendingNumerical.current = null;
    }
    saveAnswer(currentIndex, currentValue(), !isMarked(currentAnswer.status));
  };

  const handleClearResponse = () => {
    if (isNumericalAt(currentIndex)) {
      if (pendingNumerical.current?.index === currentIndex) {
        clearTimeout(pendingNumerical.current.timer);
        pendingNumerical.current = null;
      }
      const next = { ...draftsRef.current, [currentQuestion.id]: "" };
      draftsRef.current = next;
      setDrafts(next);
    }
    saveAnswer(currentIndex, null, isMarked(currentAnswer.status));
  };

  const submit = async () => {
    if (isSubmitting) return;
    try {
      setIsSubmitting(true);
      // The last typed answer must reach the server before submitting.
      await flushPendingSaves();
      const res = await submitQuizAttempt(attemptId);
      // Progress (completed sets / %) changed — refetch quiz lists & detail.
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      queryClient.invalidateQueries({ queryKey: ["quiz"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      router.replace({
        pathname: "/quiz/result/[attemptId]",
        params: { attemptId: res.data?.attemptId ?? attemptId },
      });
    } catch (e) {
      setIsSubmitting(false);
      showToast({
        type: "error",
        message: errorMessage(
          e,
          "Couldn't submit your quiz. Please try again.",
        ),
      });
    }
  };

  const confirmSubmit = async () => {
    await flushPendingSaves();
    setSheet("submit");
  };

  const confirmExit = () => {
    flushPendingSaves();
    setSheet("exit");
    return true;
  };

  // Android hardware back → confirm instead of silently leaving.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", confirmExit);
    return () => sub.remove();
  }, []);

  // No cached data, e.g. the app was reloaded on this screen.
  if (!attempt || !currentQuestion || !currentAnswer) {
    return (
      <SafeAreaView style={styles.container}>
        <AppTopBar title={title} />
        <Pressable onPress={() => router.back()} style={styles.empty}>
          <AppText variant="small" style={styles.muted}>
            {attempt
              ? "This quiz has no questions."
              : "Quiz session not found. Tap to go back and start it again."}
          </AppText>
        </Pressable>
      </SafeAreaView>
    );
  }

  const answeredCount = answers.filter(isAnswered).length;
  const markedCount = answers.filter((a) => isMarked(a.status)).length;
  const submitStats = [
    { label: "Answered", value: answeredCount, color: colors.success },
    { label: "Marked", value: markedCount, color: colors.warning },
    {
      label: "Unanswered",
      value: answers.length - answeredCount,
      color: colors.textMuted,
    },
  ];

  const progress = ((currentIndex + 1) / questions.length) * 100;
  const marked = isMarked(currentAnswer.status);
  const isLast = currentIndex === questions.length - 1;
  const isNumerical = currentQuestion.type === "NUMERICAL";
  const numericalText = isNumerical
    ? (drafts[currentQuestion.id] ?? currentAnswer.numericalAnswer ?? "")
    : "";
  const options = isNumerical
    ? []
    : [...currentQuestion.options].sort((a, b) => a.order - b.order);

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right", "bottom"]}
    >
      <AppTopBar
        // title={title}
        onBackPress={confirmExit}
        rightAction={<QuizTimer deadline={deadline} onExpire={submit} />}
      />

      <View style={styles.progressHeader}>
        <View style={styles.row}>
          <AppText variant="bodyMedium" style={styles.text}>
            Question {currentIndex + 1}
            <AppText variant="small" style={styles.muted}>
              {" "}
              / {questions.length}
            </AppText>
          </AppText>
          <Pressable
            onPress={handleMarkForReview}
            style={[styles.reviewBtn, marked && styles.reviewBtnActive]}
          >
            <AppIcon
              name="Bookmark"
              size={14}
              color={marked ? colors.onPrimary : colors.warning}
              fill={marked ? colors.onPrimary : "transparent"}
            />
            <AppText
              variant="caption"
              style={{ color: marked ? colors.onPrimary : colors.warning }}
            >
              {marked ? "Marked" : "Mark for review"}
            </AppText>
          </Pressable>
        </View>
        <View style={styles.track}>
          <View style={[styles.progress, { width: `${progress}%` }]} />
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <QuestionWebView
          question={currentQuestion.question}
          imageUrl={currentQuestion.imageUrl}
          options={options}
          selectedOptionId={currentAnswer.selectedOptionId}
          onSelect={handleSelectOption}
          onClear={handleClearResponse}
          preloadUrls={questions
            .slice(currentIndex, currentIndex + 4)
            .flatMap((q) => [q.imageUrl, ...q.options.map((o) => o.imageUrl)])
            .filter((u): u is string => !!u)}
        />

        {isNumerical && (
          <View style={styles.numerical}>
            <View style={styles.row}>
              <AppText variant="smallBold" style={styles.optionsLabel}>
                Your answer:
              </AppText>
              {numericalText !== "" && (
                <Pressable onPress={handleClearResponse} hitSlop={8}>
                  <AppText variant="small" style={styles.clearText}>
                    Clear response
                  </AppText>
                </Pressable>
              )}
            </View>
            <TextInput
              key={currentQuestion.id}
              value={numericalText}
              onChangeText={handleNumericalChange}
              onBlur={flushPendingSaves}
              placeholder="Enter a numerical value"
              placeholderTextColor={colors.textMuted}
              // iOS decimal-pad has no minus key.
              keyboardType={
                Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric"
              }
              autoCorrect={false}
              autoCapitalize="none"
              spellCheck={false}
              returnKeyType="done"
              maxLength={20}
              style={[
                styles.numericalInput,
                numericalText !== "" && styles.numericalInputFilled,
              ]}
            />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          variant="outline"
          disabled={currentIndex === 0}
          onPress={() => goTo(currentIndex - 1)}
          style={styles.navBtn}
        >
          Previous
        </AppButton>
        <Pressable
          onPress={() => {
            flushPendingSaves();
            setShowPalette(true);
          }}
          style={styles.paletteBtn}
        >
          <AppIcon name="LayoutGrid" size={24} color={colors.onPrimary} />
        </Pressable>
        {isLast ? (
          <AppButton
            onPress={confirmSubmit}
            loading={isSubmitting}
            style={styles.navBtn}
          >
            Submit
          </AppButton>
        ) : (
          <AppButton
            onPress={() => goTo(currentIndex + 1)}
            style={styles.navBtn}
          >
            Next
          </AppButton>
        )}
      </View>

      <QuestionPalette
        visible={showPalette}
        onClose={() => setShowPalette(false)}
        statuses={paletteStatuses}
        currentIndex={currentIndex}
        onSelect={goTo}
      />

      <ConfirmSheet
        visible={sheet === "submit"}
        icon="Send"
        title="Submit quiz?"
        message="You can't change your answers after submitting."
        confirmLabel="Submit"
        cancelLabel="Keep answering"
        loading={isSubmitting}
        onConfirm={submit}
        onCancel={() => setSheet(null)}
      >
        <View style={styles.sheetStats}>
          {submitStats.map((s) => (
            <View key={s.label} style={styles.sheetStat}>
              <AppText variant="subtitle" style={{ color: s.color }}>
                {s.value}
              </AppText>
              <AppText variant="caption" style={styles.muted}>
                {s.label}
              </AppText>
            </View>
          ))}
        </View>
      </ConfirmSheet>

      <ConfirmSheet
        visible={sheet === "exit"}
        icon="LogOut"
        tone="error"
        title="Leave quiz?"
        message="Your answers are saved and the timer keeps running. Start the quiz again to resume."
        confirmLabel="Leave"
        cancelLabel="Stay"
        confirmVariant="danger"
        onConfirm={() => {
          setSheet(null);
          router.back();
        }}
        onCancel={() => setSheet(null)}
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    empty: { alignItems: "center", marginTop: Spacing.xl },
    text: { color: colors.text },
    muted: { color: colors.textSecondary },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    pressed: { opacity: 0.8 },

    progressHeader: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    track: {
      height: 6,
      marginTop: Spacing.md,
      borderRadius: Radius.full,
      backgroundColor: colors.surface,
      overflow: "hidden",
    },
    progress: { height: "100%", backgroundColor: colors.primary },

    reviewBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: Radius.full,
      borderWidth: 1,
      borderColor: colors.warning,
    },
    reviewBtnActive: { backgroundColor: colors.warning },

    scroll: { flex: 1 },
    content: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing.section,
    },
    questionText: { color: colors.text, marginBottom: Spacing.xl },
    questionImage: {
      width: "100%",
      height: 200,
      borderRadius: Radius.sm,
      marginBottom: Spacing.xl,
    },
    optionsLabel: { color: colors.primary },
    numerical: { gap: Spacing.md, marginTop: Spacing.lg },
    numericalInput: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: Radius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      fontSize: 16,
      color: colors.text,
      backgroundColor: colors.background,
    },
    numericalInputFilled: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    clearText: { color: colors.error },

    options: { gap: Spacing.md, marginTop: Spacing.md },
    option: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: Spacing.md,
      padding: Spacing.md,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    optionSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    letter: {
      width: 28,
      height: 28,
      borderRadius: Radius.full,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    letterSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    optionBody: { flex: 1, gap: Spacing.sm, paddingTop: Spacing.xs },
    optionTextSelected: { color: colors.primary, fontWeight: "600" },
    optionImage: {
      width: "70%",
      height: 120,
      borderRadius: Radius.sm,
    },

    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    navBtn: { flex: 1 },
    sheetStats: {
      flexDirection: "row",
      alignSelf: "stretch",
      marginTop: Spacing.lg,
      paddingVertical: Spacing.md,
      borderRadius: Radius.md,
      backgroundColor: colors.surface,
    },
    sheetStat: { flex: 1, alignItems: "center", gap: Spacing.xxs },
    paletteBtn: {
      padding: Spacing.sm,
      borderRadius: Radius.md,
      backgroundColor: colors.primary,
    },
  });

export default QuizAttemptScreen;
