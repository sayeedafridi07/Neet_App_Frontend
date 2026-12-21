import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { useKeywordRevisions } from "@/hooks/useKeywordRevisions";
import { Radius, ScreenWidth, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AudioLecture } from "@/types";
import { getKeywordTitleSize, shuffle } from "@/utils/keyword";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];
type Styles = ReturnType<typeof createStyles>;

export type FlashcardMode = "line" | "random";

const PAGE_WIDTH = ScreenWidth;

const close = () => (router.canGoBack() ? router.back() : router.replace("/"));

const KeywordFlashcardsScreen = () => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { subjectId, classId, chapterId, mode } = useLocalSearchParams<{
    subjectId: string;
    classId: string;
    chapterId: string;
    mode: FlashcardMode;
  }>();
  const isRandom = mode === "random";

  // Same query as the chapter list, so this is normally served from cache
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useKeywordRevisions(subjectId, classId);
  const chapter = response?.data?.find((c) => c.id === chapterId);

  // Bumped by the shuffle button to deal a fresh random order
  const [deal, setDeal] = useState(0);
  const cards = useMemo<AudioLecture[]>(() => {
    const keywords = chapter?.keywordRevisions ?? [];
    return isRandom ? shuffle(keywords) : keywords;
    // deal is only here to reshuffle on demand
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter, isRandom, deal]);

  const listRef = useRef<FlatList<AudioLecture>>(null);
  const [index, setIndex] = useState(0);
  const total = cards.length;
  const isLast = index === total - 1;

  const goTo = (next: number) => {
    if (next < 0 || next >= total) return;
    listRef.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };

  const reshuffle = () => {
    setDeal((d) => d + 1);
    setIndex(0);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  // Keeps the counter in step when the user swipes instead of tapping buttons
  const onSwipeEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / PAGE_WIDTH));

  const renderCard = useCallback(
    ({ item }: { item: AudioLecture }) => (
      <View style={styles.page}>
        <Flashcard keyword={item} styles={styles} colors={colors} />
      </View>
    ),
    [styles, colors],
  );

  const title = chapter?.name ?? "Keywords";

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right", "bottom"]}
    >
      <AppTopBar
        title={title}
        rightAction={
          isRandom && total > 1 ? (
            <Pressable onPress={reshuffle} hitSlop={Spacing.sm}>
              <AppIcon name="Shuffle" size={20} color={colors.text} />
            </Pressable>
          ) : undefined
        }
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : total === 0 ? (
        <Pressable
          style={styles.center}
          onPress={() => (isError ? refetch() : close())}
        >
          <AppText variant="small" style={styles.muted}>
            {isError
              ? "Couldn't load keywords. Tap to retry."
              : "No keywords in this chapter yet."}
          </AppText>
        </Pressable>
      ) : (
        <>
          <View style={styles.progress}>
            <View style={styles.progressRow}>
              <AppText variant="overline" style={styles.modeLabel}>
                {isRandom ? "RANDOM" : "LINE BY LINE"}
              </AppText>
              <AppText variant="caption" style={styles.muted}>
                {index + 1} / {total}
              </AppText>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${((index + 1) / total) * 100}%` },
                ]}
              />
            </View>
          </View>

          <FlatList
            ref={listRef}
            data={cards}
            keyExtractor={(item) => item.id}
            renderItem={renderCard}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            getItemLayout={(_, i) => ({
              length: PAGE_WIDTH,
              offset: PAGE_WIDTH * i,
              index: i,
            })}
            initialNumToRender={2}
            maxToRenderPerBatch={3}
            windowSize={5}
            onMomentumScrollEnd={onSwipeEnd}
            style={styles.pager}
          />

          <View style={styles.actions}>
            <AppButton
              variant="outline"
              style={styles.action}
              disabled={index === 0}
              onPress={() => goTo(index - 1)}
            >
              Previous
            </AppButton>
            <AppButton
              style={styles.action}
              onPress={() => (isLast ? close() : goTo(index + 1))}
            >
              {isLast ? "Done" : "Next"}
            </AppButton>
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

type FlashcardProps = {
  keyword: AudioLecture;
  styles: Styles;
  colors: Colors;
};

// Front shows the keyword; tapping flips to its description when there is one
const Flashcard = ({ keyword, styles, colors }: FlashcardProps) => {
  const hasBack = !!keyword.description?.trim();
  // Some keywords come without a title and carry an image instead
  const title = keyword.title?.trim();
  const imageUrl = keyword.imageUrl?.trim();
  const pageRef = String(keyword.pageReference ?? "").trim();
  const pageBadge = pageRef ? (
    <View style={styles.pageRef}>
      <AppText variant="caption" style={styles.pageRefText}>
        {pageRef}
      </AppText>
    </View>
  ) : null;
  const flip = useSharedValue(0);

  const toggle = () => {
    if (!hasBack) return;
    flip.value = withTiming(flip.value > 0.5 ? 0 : 1, { duration: 300 });
  };

  const frontStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateY: `${interpolate(flip.value, [0, 1], [0, 180])}deg` },
    ],
  }));
  const backStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateY: `${interpolate(flip.value, [0, 1], [180, 360])}deg` },
    ],
  }));

  return (
    <Pressable style={styles.cardWrap} onPress={toggle}>
      <Animated.View style={[styles.card, frontStyle]}>
        {pageBadge}
        {imageUrl && (
          <Image
            source={{ uri: imageUrl }}
            style={[
              styles.keywordImage,
              title ? styles.keywordImageSmall : null,
            ]}
            contentFit="contain"
            transition={200}
          />
        )}
        {title ? (
          <AppText style={[styles.keyword, getKeywordTitleSize(title)]}>
            {title}
          </AppText>
        ) : null}
        {hasBack && (
          <View style={styles.hint}>
            <AppIcon name="RotateCw" size={14} color={colors.onPrimary} />
            <AppText variant="caption" style={styles.hintText}>
              Tap to see the explanation
            </AppText>
          </View>
        )}
      </Animated.View>

      {hasBack && (
        <Animated.View style={[styles.card, styles.back, backStyle]}>
          {pageBadge}
          <AppText variant="overline" style={styles.cardLabel}>
            EXPLANATION
          </AppText>
          <AppText variant="default" style={styles.description}>
            {keyword.description}
          </AppText>
        </Animated.View>
      )}
    </Pressable>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1 },
    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: Spacing.xl,
    },
    muted: { color: colors.textSecondary },
    progress: {
      gap: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
    },
    progressRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    modeLabel: { color: colors.primary },
    track: {
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      overflow: "hidden",
    },
    fill: { height: "100%", backgroundColor: colors.primary },
    pager: { flex: 1 },
    page: {
      width: PAGE_WIDTH,
      padding: Spacing.lg,
    },
    cardWrap: { flex: 1 },
    card: {
      ...StyleSheet.absoluteFill,
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.lg,
      padding: Spacing.xxl,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.primary,
      backfaceVisibility: "hidden",
    },
    back: { backgroundColor: colors.surface },
    cardLabel: { color: colors.primary },
    keyword: {
      color: colors.onPrimary,
      fontWeight: "600",
      textAlign: "center",
    },
    keywordImage: { width: "100%", flex: 1, maxHeight: "70%" },
    keywordImageSmall: { maxHeight: "45%" },
    description: { color: colors.text, textAlign: "center" },
    hint: {
      position: "absolute",
      bottom: Spacing.lg,
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
    },
    hintText: { color: colors.onPrimary, opacity: 0.8 },
    pageRef: {
      position: "absolute",
      top: Spacing.lg,
      alignSelf: "center",
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: Radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pageRefText: { color: colors.textSecondary, fontWeight: "600" },
    actions: {
      flexDirection: "row",
      gap: Spacing.md,
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.lg,
    },
    action: { flex: 1 },
  });

export default KeywordFlashcardsScreen;
