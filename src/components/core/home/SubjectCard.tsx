import { Skeleton } from "@/components/core/performance/Skeleton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { currentApp } from "@/config/currentApp";
import { useIsPremium } from "@/hooks/useCurrentUser";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { Subject } from "@/types";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

type Colors = ReturnType<typeof useTheme>["colors"];

const CARD_HEIGHT = 190;

type FullTestText = {
  title: string;
  tagline: string;
  testSeries: string;
  premium: string;
};

const FULL_TEST_TEXT_BY_LANGUAGE: Record<
  typeof currentApp.language,
  FullTestText
> = {
  en: {
    title: "Full Test",
    tagline: "Mock & previous papers test",
    testSeries: "Test Series",
    premium: "Premium",
  },
  hi: {
    title: "फुल टेस्ट",
    tagline: "मॉक और पिछले वर्षों के पेपर",
    testSeries: "टेस्ट सीरीज़",
    premium: "प्रीमियम",
  },
  gu: {
    title: "ફુલ ટેસ્ટ",
    tagline: "મોક અને પાછલાં વર્ષોનાં પેપર",
    testSeries: "ટેસ્ટ સિરીઝ",
    premium: "પ્રીમિયમ",
  },
};

const FULL_TEST_TEXT = FULL_TEST_TEXT_BY_LANGUAGE[currentApp.language];

const SubjectCard = ({ subject }: { subject: Subject }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <Pressable
      onPress={() => router.push(`/subject/${subject.id}`)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: subject.color },
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
      ]}
    >
      {/* soft darkening gradient, Spotify-style */}
      <View style={styles.cardShade} pointerEvents="none" />

      {/* tilted "album art" tile peeking from the corner */}
      <View style={styles.artTile} pointerEvents="none">
        <AppIcon
          name={subject.icon}
          size={72}
          color={styles.cardTitle.color}
          strokeWidth={1.5}
        />
      </View>

      <View style={styles.cardTop}>
        <AppText variant="display" style={styles.cardTitle}>
          {subject.title}
        </AppText>
        <AppText variant="small" style={styles.cardTagline}>
          {subject.tagline}
        </AppText>
      </View>

      <View style={styles.cardBottom}>
        <View style={styles.chips}>
          {(
            [
              ["BookOpenCheck", subject.counts.quizzes],
              ["Key", subject.counts.keywordRevisions],
              ["Headphones", subject.counts.audioLectures],
            ] as const
          )
            .filter(([, count]) => count > 0)
            .map(([icon, count]) => (
              <View key={icon} style={styles.chip}>
                <AppIcon name={icon} size={14} color={colors.onCard} />
                <AppText variant="caption" style={styles.chipText}>
                  {count}
                </AppText>
              </View>
            ))}
        </View>
        <View style={styles.playButton}>
          <AppIcon
            name="ArrowUpRight"
            size={24}
            color={styles.playIcon.color}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default SubjectCard;

/** CTA card for full-syllabus mock tests — opens the Test Series tab. */
export const FullTestCard = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const isPremiumUser = useIsPremium();

  return (
    <Pressable
      onPress={() => router.push("/test-series")}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: FULL_TEST_COLOR },
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
      ]}
    >
      <View style={styles.cardShade} pointerEvents="none" />

      <View style={styles.artTile} pointerEvents="none">
        <AppIcon
          name="ClipboardCheck"
          size={72}
          color={styles.cardTitle.color}
          strokeWidth={1.5}
        />
      </View>

      <View style={styles.cardTop}>
        <AppText variant="display" style={styles.cardTitle}>
          {FULL_TEST_TEXT.title}
        </AppText>
        <AppText variant="small" style={styles.cardTagline}>
          {FULL_TEST_TEXT.tagline}
        </AppText>
      </View>

      <View style={styles.cardBottom}>
        <View style={styles.chips}>
          <View style={styles.chip}>
            <AppIcon name="Timer" size={14} color={colors.onCard} />
            <AppText variant="caption" style={styles.chipText}>
              {FULL_TEST_TEXT.testSeries}
            </AppText>
          </View>
          {!isPremiumUser && (
            <View style={styles.chip}>
              <Image
                source={CROWN_IMAGE}
                style={styles.crown}
                contentFit="contain"
              />
              <AppText variant="caption" style={styles.chipText}>
                {FULL_TEST_TEXT.premium}
              </AppText>
            </View>
          )}
        </View>
        <View style={styles.playButton}>
          <AppIcon
            name="ArrowUpRight"
            size={24}
            color={styles.playIcon.color}
          />
        </View>
      </View>
    </Pressable>
  );
};

const FULL_TEST_COLOR = "#0F766E";
const CROWN_IMAGE = require("../../../assets/images/crown.png");

/** Placeholder matching SubjectCard's layout. */
export const SubjectCardSkeleton = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <View style={[styles.cardTop, { gap: Spacing.sm }]}>
        <Skeleton width="60%" height={32} />
        <Skeleton width="85%" height={14} />
      </View>
      <View style={styles.cardBottom}>
        <View style={styles.chips}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width={52} height={28} radius={Radius.full} />
          ))}
        </View>
        <Skeleton width={52} height={52} radius={Radius.full} />
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      height: CARD_HEIGHT,
      borderRadius: Radius.md,
      padding: Spacing.xl,
      paddingBottom: Spacing.lg,
      overflow: "hidden",
      justifyContent: "space-between",
    },
    cardShade: {
      ...StyleSheet.absoluteFill,
      experimental_backgroundImage:
        "linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)",
    },
    artTile: {
      position: "absolute",
      right: -18,
      top: 18,
      width: 120,
      height: 120,
      borderRadius: Radius.sm,
      backgroundColor: colors.cardTile,
      alignItems: "center",
      justifyContent: "center",
      transform: [{ rotate: "22deg" }],
    },
    cardTop: { maxWidth: "70%" },
    cardTitle: {
      color: colors.onCard,
    },
    cardTagline: {
      color: colors.onCardMuted,
      marginTop: Spacing.xs,
    },
    cardBottom: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.lg,
    },
    chips: {
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: Spacing.xs,
    },
    chip: {
      height: 28,
      paddingHorizontal: Spacing.md,
      borderRadius: Radius.full,
      backgroundColor: colors.cardTile,
      flexDirection: "row",
      gap: Spacing.xs,
      alignItems: "center",
      justifyContent: "center",
    },
    chipText: { color: colors.onCard },
    crown: { width: 16, height: 16 },
    playButton: {
      width: 52,
      height: 52,
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: colors.shadow,
      shadowOpacity: 0.35,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    playIcon: { color: colors.onPrimary },
  });
