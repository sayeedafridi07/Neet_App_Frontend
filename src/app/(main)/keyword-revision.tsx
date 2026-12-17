import { Skeleton } from "@/components/core/performance/Skeleton";
import PremiumBanner from "@/components/core/premium/PremiumBanner";
import AppIcon from "@/components/ui/AppIcon";
import AppSegmentedControl from "@/components/ui/AppSegmentedControl";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { useClasses } from "@/hooks/useClasses";
import { useIsPremium } from "@/hooks/useCurrentUser";
import { useKeywordRevisions } from "@/hooks/useKeywordRevisions";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AudioLecture } from "@/types";
import type { FlashcardMode } from "./keyword-flashcards";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];
type Styles = ReturnType<typeof createStyles>;
type IconName = Parameters<typeof AppIcon>[0]["name"];

type Chapter = {
  key: string;
  number: number;
  title: string;
  keywords: AudioLecture[];
};

type Mode = FlashcardMode;

const MODES: { mode: Mode; label: string; icon: IconName }[] = [
  { mode: "line", label: "Line by Line", icon: "List" },
  { mode: "random", label: "Random Keywords", icon: "Shuffle" },
];

const KeywordRevisionScreen = () => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();

  const {
    classOptions,
    classId,
    className,
    selectedClass,
    setSelectedClassId,
    isLoading: isClassesLoading,
    isError: isClassesError,
    refetch: refetchClasses,
  } = useClasses();

  const isPremiumUser = useIsPremium();
  const isLocked = !!selectedClass?.isPremium && !isPremiumUser;

  const {
    data: response,
    isLoading: isRevisionsLoading,
    isError: isRevisionsError,
    refetch: refetchRevisions,
  } = useKeywordRevisions(subjectId, classId);
  // isLoading is only true while a request is in flight, so a disabled
  // revisions query (no class yet) doesn't spin forever
  const isLoading = isClassesLoading || isRevisionsLoading;
  const isError = isClassesError || isRevisionsError;
  const refetch = () =>
    isClassesError || !classId ? refetchClasses() : refetchRevisions();
  const pullToRefresh = usePullToRefresh(refetch);

  const chapters = useMemo<Chapter[]>(
    () =>
      (response?.data ?? []).map((chapter, index) => ({
        key: chapter.id,
        number: index + 1,
        title: chapter.name,
        keywords: chapter.keywordRevisions,
      })),
    [response],
  );

  // Chapters start expanded; the chevron collapses one
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggle = useCallback(
    (key: string) =>
      setCollapsed((prev) => {
        const next = new Set(prev);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      }),
    [],
  );

  // Flashcards read the keywords from the shared query cache, so only ids travel
  const start = useCallback(
    (chapter: Chapter, mode: Mode) => {
      if (isLocked) return router.push("/subscription");
      if (chapter.keywords.length === 0 || !classId) return;
      router.push({
        pathname: "/keyword-flashcards",
        params: { subjectId, classId, chapterId: chapter.key, mode },
      });
    },
    [isLocked, subjectId, classId],
  );

  const renderChapter = useCallback(
    ({ item }: { item: Chapter }) => (
      <ChapterCard
        chapter={item}
        expanded={!collapsed.has(item.key)}
        locked={isLocked}
        onToggle={toggle}
        onStart={start}
        styles={styles}
        colors={colors}
      />
    ),
    [collapsed, isLocked, toggle, start, styles, colors],
  );

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar title="Keyword Revision" />

      {classId && classOptions.length > 0 && (
        <AppSegmentedControl
          options={classOptions}
          value={classId}
          onChange={setSelectedClassId}
          style={styles.segment}
        />
      )}

      <FlatList
        data={chapters}
        keyExtractor={(chapter) => chapter.key}
        renderItem={renderChapter}
        extraData={collapsed}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          isLocked && chapters.length > 0 ? (
            <PremiumBanner
              title={`Unlock ${className}`}
              description="Revise every keyword for your exam with quick audio clips."
            />
          ) : null
        }
        refreshing={pullToRefresh.refreshing}
        onRefresh={pullToRefresh.onRefresh}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.skeletons}>
              {[0, 1, 2].map((c) => (
                <View key={c} style={styles.card}>
                  <Skeleton width="25%" height={12} />
                  <Skeleton width="60%" height={18} />
                  <View style={styles.divider} />
                  <View style={styles.modes}>
                    <Skeleton width="48%" height={100} radius={Radius.md} />
                    <Skeleton width="48%" height={100} radius={Radius.md} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Pressable onPress={() => refetch()} style={styles.empty}>
              <AppText variant="small" style={styles.emptyText}>
                {isError
                  ? "Couldn't load keyword revisions. Tap to retry."
                  : "No keyword revisions available yet."}
              </AppText>
            </Pressable>
          )
        }
      />
    </SafeAreaView>
  );
};

type ChapterCardProps = {
  chapter: Chapter;
  expanded: boolean;
  locked: boolean;
  onToggle: (key: string) => void;
  onStart: (chapter: Chapter, mode: Mode) => void;
  styles: Styles;
  colors: Colors;
};

const ChapterCard = ({
  chapter,
  expanded,
  locked,
  onToggle,
  onStart,
  styles,
  colors,
}: ChapterCardProps) => {
  const empty = chapter.keywords.length === 0;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onToggle(chapter.key)}
        style={styles.header}
        hitSlop={Spacing.xs}
      >
        <View style={styles.headerText}>
          <AppText variant="overline" style={styles.chapterNumber}>
            CHAPTER {chapter.number}
          </AppText>
          <AppText variant="cardTitle" style={styles.chapterTitle}>
            {chapter.title}
          </AppText>
        </View>
        <AppIcon
          name={expanded ? "ChevronUp" : "ChevronDown"}
          size={20}
          color={colors.text}
        />
      </Pressable>

      {expanded && (
        <>
          <View style={styles.divider} />
          {empty ? (
            <AppText variant="small" style={styles.emptyText}>
              No keywords in this chapter yet.
            </AppText>
          ) : (
            <View style={styles.modes}>
              {MODES.map(({ mode, label, icon }) => (
                <Pressable
                  key={mode}
                  onPress={() => onStart(chapter, mode)}
                  style={({ pressed }) => [
                    styles.mode,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.modeIcon}>
                    <AppIcon name={icon} size={20} color={colors.onPrimary} />
                  </View>
                  <AppText variant="smallBold" style={styles.modeLabel}>
                    {label}
                  </AppText>
                  {locked && (
                    <View style={styles.lock}>
                      <AppIcon
                        name="Lock"
                        size={14}
                        color={colors.textSecondary}
                      />
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1 },
    segment: {
      marginHorizontal: Spacing.lg,
      marginTop: Spacing.sm,
      marginBottom: Spacing.md,
    },
    list: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.xs,
      paddingBottom: Spacing.xxl,
      gap: Spacing.lg,
    },
    card: {
      gap: Spacing.xs,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      backgroundColor: colors.background,
      // soft lift on iOS / Android
      shadowColor: colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    header: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
    headerText: { flex: 1, gap: Spacing.xxs },
    chapterNumber: { color: colors.primary },
    chapterTitle: { color: colors.text },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: Spacing.md,
    },
    modes: { flexDirection: "row", gap: Spacing.md },
    mode: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.sm,
      borderRadius: Radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    pressed: { opacity: 0.7 },
    modeIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
    },
    modeLabel: { color: colors.text, textAlign: "center" },
    lock: { position: "absolute", top: Spacing.sm, right: Spacing.sm },
    skeletons: { gap: Spacing.lg },
    empty: { alignItems: "center", marginTop: Spacing.xl },
    emptyText: { color: colors.textSecondary },
  });

export default KeywordRevisionScreen;
