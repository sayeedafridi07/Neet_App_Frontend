import { Skeleton } from "@/components/core/performance/Skeleton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { AudioLecture } from "@/types";
import { formatDuration } from "@/utils/duration";
import { Image } from "expo-image";
import { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface AudioLectureCardProps {
  lecture: AudioLecture;
  onPress: (lecture: AudioLecture) => void;
  /** Currently playing: green title + speaker icon in place of the duration */
  active?: boolean;
  /** Premium content: lock icon replaces the duration */
  locked?: boolean;
  /** Hide the duration and speaker icon (keywords are flash cards, not audio) */
  hideDuration?: boolean;
}

const AudioLectureCard = ({
  lecture,
  onPress,
  active = false,
  locked = false,
  hideDuration = false,
}: AudioLectureCardProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      onPress={() => onPress(lecture)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {lecture.imageUrl?.trim() ? (
        <Image
          source={lecture.imageUrl}
          style={styles.thumb}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <View style={[styles.thumb, styles.thumbIcon]}>
          <AppIcon name="Music" size={20} color={colors.primary} />
        </View>
      )}

      <View style={styles.info}>
        <View style={styles.titleRow}>
          <AppText
            variant="bodyMedium"
            numberOfLines={1}
            style={[styles.title, active && styles.activeTitle]}
          >
            {lecture.title}
          </AppText>
        </View>
        {!!lecture.description && (
          <AppText variant="small" numberOfLines={1} style={styles.subtitle}>
            {lecture.description}
          </AppText>
        )}
      </View>

      {locked ? (
        <View style={styles.lock}>
          <AppIcon name="Lock" size={16} color={colors.textSecondary} />
        </View>
      ) : hideDuration ? null : active ? (
        <AppIcon name="Volume2" size={18} color={colors.primary} />
      ) : (
        <AppText variant="small" style={styles.duration}>
          {formatDuration(lecture.duration)}
        </AppText>
      )}
    </Pressable>
  );
};

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
    },
    pressed: { opacity: 0.6 },
    thumb: {
      width: 42,
      height: 42,
      borderRadius: Radius.xs,
      backgroundColor: colors.border,
    },
    thumbIcon: {
      backgroundColor: colors.primary + "22",
      alignItems: "center",
      justifyContent: "center",
    },
    info: { flex: 1, gap: Spacing.xxs },
    titleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
    title: { flexShrink: 1, color: colors.text },
    activeTitle: { color: colors.primary },
    subtitle: { color: colors.textSecondary },
    lock: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
    },
    duration: { color: colors.textMuted, fontVariant: ["tabular-nums"] },
  });

/** Placeholder matching AudioLectureCard's row layout. */
export const AudioLectureCardSkeleton = () => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.row}>
      <Skeleton width={42} height={42} radius={Radius.xs} />
      <View style={styles.info}>
        <Skeleton width="75%" height={14} />
        <Skeleton width="40%" height={12} />
      </View>
      <Skeleton width={36} height={12} />
    </View>
  );
};

export default AudioLectureCard;
