import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { ComponentProps } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

export type ImagePickerAction = "camera" | "library" | "remove";

type ImagePickerSheetProps = {
  visible: boolean;
  /** Shows the "Remove photo" option. */
  canRemove?: boolean;
  onSelect: (action: ImagePickerAction) => void;
  onClose: () => void;
};

/** Bottom sheet for picking a profile photo from the camera or gallery. */
export const ImagePickerSheet = ({
  visible,
  canRemove = false,
  onSelect,
  onClose,
}: ImagePickerSheetProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);

  const options: {
    action: ImagePickerAction;
    icon: ComponentProps<typeof AppIcon>["name"];
    label: string;
  }[] = [
    { action: "camera", icon: "Camera", label: "Take photo" },
    { action: "library", icon: "Image", label: "From gallery" },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[styles.sheet, { paddingBottom: Spacing.lg + insets.bottom }]}
        >
          <View style={styles.handle} />

          <AppText variant="subtitle" style={styles.title}>
            Profile photo
          </AppText>
          <AppText variant="small" style={styles.subtitle}>
            Take a new photo or choose one from your gallery
          </AppText>

          <View style={styles.options}>
            {options.map((option) => (
              <Pressable
                key={option.action}
                onPress={() => onSelect(option.action)}
                style={({ pressed }) => [
                  styles.option,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={option.label}
              >
                <View style={styles.dashedCircle}>
                  <AppIcon
                    name={option.icon}
                    size={32}
                    color={colors.primary}
                  />
                </View>
                <AppText style={styles.optionLabel}>{option.label}</AppText>
              </Pressable>
            ))}
          </View>

          {canRemove ? (
            <Pressable
              onPress={() => onSelect("remove")}
              style={({ pressed }) => [
                styles.removeButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
            >
              <AppIcon name="Trash2" size={18} color={colors.error} />
              <AppText variant="smallBold" style={styles.removeText}>
                Remove photo
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

const CIRCLE_SIZE = 96;

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: colors.overlay,
    },
    sheet: {
      backgroundColor: colors.background,
      borderTopLeftRadius: Radius.lg,
      borderTopRightRadius: Radius.lg,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
    },
    handle: {
      alignSelf: "center",
      width: 40,
      height: 4,
      borderRadius: Radius.full,
      backgroundColor: colors.border,
      marginBottom: Spacing.xl,
    },
    title: { color: colors.text },
    subtitle: {
      color: colors.textSecondary,
      marginTop: Spacing.xs,
    },
    options: {
      flexDirection: "row",
      justifyContent: "center",
      gap: Spacing.xxl * 2,
      marginVertical: Spacing.xl,
    },
    option: { alignItems: "center", gap: Spacing.md },
    dashedCircle: {
      width: CIRCLE_SIZE,
      height: CIRCLE_SIZE,
      borderRadius: CIRCLE_SIZE / 2,
      borderWidth: 2,
      borderStyle: "dashed",
      borderColor: colors.primary,
      backgroundColor: `${colors.primary}0D`,
      alignItems: "center",
      justifyContent: "center",
    },
    optionLabel: { color: colors.text },
    removeButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.sm,
      paddingVertical: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    removeText: { color: colors.error },
    pressed: { opacity: 0.6 },
  });
