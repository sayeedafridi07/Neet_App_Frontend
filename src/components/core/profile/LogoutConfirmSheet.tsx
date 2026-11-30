import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

type LogoutConfirmSheetProps = {
  visible: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export const LogoutConfirmSheet = ({
  visible,
  loading = false,
  onCancel,
  onConfirm,
}: LogoutConfirmSheetProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = createStyles(colors);

  const close = () => {
    if (!loading) onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={close}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityLabel="Dismiss"
        />
        <View
          style={[styles.sheet, { paddingBottom: Spacing.lg + insets.bottom }]}
        >
          <View style={styles.handle} />

          <View style={styles.iconWrap}>
            <AppIcon name="LogOut" size={28} color={colors.error} />
          </View>

          <AppText variant="subtitle" style={styles.title}>
            Log out?
          </AppText>
          <AppText variant="small" style={styles.message}>
            Are you sure you want to log out? You'll need to verify your phone
            number again to sign back in.
          </AppText>

          <View style={styles.actions}>
            <AppButton
              variant="danger"
              size="large"
              loading={loading}
              onPress={onConfirm}
            >
              Yes, log out
            </AppButton>
            <AppButton
              variant="secondary"
              size="large"
              disabled={loading}
              onPress={close}
            >
              Cancel
            </AppButton>
          </View>
        </View>
      </View>
    </Modal>
  );
};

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
      alignItems: "center",
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: Radius.full,
      backgroundColor: colors.border,
      marginBottom: Spacing.xl,
    },
    iconWrap: {
      width: 64,
      height: 64,
      borderRadius: Radius.full,
      backgroundColor: colors.error + "1A",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: Spacing.lg,
    },
    title: {
      color: colors.text,
      textAlign: "center",
    },
    message: {
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: Spacing.xs,
      paddingHorizontal: Spacing.md,
    },
    actions: {
      alignSelf: "stretch",
      gap: Spacing.sm,
      marginTop: Spacing.xl,
    },
  });
