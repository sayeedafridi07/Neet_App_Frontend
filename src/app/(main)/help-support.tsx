import { createSupportTicket, myTicketsQueryKey } from "@/api/support.api";
import FilterChips from "@/components/core/performance/FilterChips";
import SectionHeader from "@/components/core/performance/SectionHeader";
import { AppButton } from "@/components/ui/AppButton";
import AppIcon from "@/components/ui/AppIcon";
import { AppInput } from "@/components/ui/AppInput";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import {
  MAX_MESSAGE_LENGTH,
  supportTicketSchema,
} from "@/schema/support.schema";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import type { TicketCategory } from "@/types";
import { CATEGORY_OPTIONS } from "@/utils/support";
import { showToast } from "@/utils/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

const HelpSupportScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const queryClient = useQueryClient();
  const [category, setCategory] = useState<TicketCategory>("TECHNICAL");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string>();

  const { mutate: submitTicket, isPending } = useMutation({
    mutationFn: createSupportTicket,

    onSuccess: (response) => {
      if (!response.success) {
        showToast({
          type: "error",
          message: response.message || "Couldn't send your message",
        });
        return;
      }
      setMessage("");
      queryClient.invalidateQueries({ queryKey: myTicketsQueryKey });
      showToast({
        type: "success",
        message: response.message || "Message sent successfully",
      });
    },
  });

  const handleSubmit = () => {
    const result = supportTicketSchema.safeParse({ category, message });

    // Hide keyboard
    Keyboard.dismiss();

    if (!result.success) {
      setError(result.error.issues[0]?.message);
      return;
    }

    submitTicket(result.data);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <AppTopBar
        title="Help & Support"
        rightAction={
          <Pressable
            onPress={() => router.push("/my-tickets")}
            hitSlop={10}
            style={({ pressed }) => [
              styles.topBarLink,
              pressed && styles.pressed,
            ]}
          >
            <AppText variant="smallBold" style={styles.topBarLinkText}>
              My Tickets
            </AppText>
          </Pressable>
        }
      />
      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={20}
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <AppText variant="title" style={styles.title}>
            We&apos;re here to help
          </AppText>
          <AppText variant="small" style={styles.subtitle}>
            Questions, feedback or found a mistake? Reach out anytime.
          </AppText>
        </View>

        <View style={styles.sections}>
          <View style={styles.card}>
            <SectionHeader title="Send us a message" />
            <View style={styles.field}>
              <AppText variant="smallBold" style={styles.linkText}>
                Category
              </AppText>
              <FilterChips
                options={CATEGORY_OPTIONS}
                value={category}
                onChange={setCategory}
                style={styles.chipsScroll}
                contentStyle={styles.chipsContent}
              />
            </View>
            <AppInput
              label="Message"
              placeholder="Tell us what's on your mind…"
              value={message}
              onChangeText={(t) => {
                setMessage(t);
                if (error) setError(undefined);
              }}
              multiline
              textAlignVertical="top"
              maxLength={MAX_MESSAGE_LENGTH}
              error={error}
              style={styles.textArea}
              editable={!isPending}
            />
            <AppText variant="caption" style={styles.counter}>
              {message.trim().length}/{MAX_MESSAGE_LENGTH}
            </AppText>
            <AppButton
              size="large"
              onPress={handleSubmit}
              loading={isPending}
              disabled={isPending}
            >
              Send message
            </AppButton>
          </View>

          <View style={styles.note}>
            <AppIcon name="Clock" size={16} color={colors.textMuted} />
            <AppText variant="small" style={styles.noteText}>
              We usually reply within a few hours.
            </AppText>
          </View>
        </View>
      </KeyboardAwareScrollView>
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
    header: {
      paddingTop: Spacing.md,
      marginBottom: Spacing.xl,
      gap: Spacing.xs,
    },
    title: { color: colors.text },
    subtitle: { color: colors.textSecondary },
    sections: { gap: Spacing.xxl },
    linkText: { color: colors.text },
    card: {
      gap: Spacing.lg,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderBottomWidth: 4,
      borderColor: colors.border,
    },
    field: { gap: Spacing.sm },
    chipsScroll: { marginHorizontal: -Spacing.lg },
    chipsContent: { paddingHorizontal: Spacing.lg },
    textArea: {
      minHeight: 120,
      paddingVertical: Spacing.md,
    },
    note: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: Spacing.xs,
    },
    noteText: { color: colors.textMuted },
    counter: {
      color: colors.textMuted,
      alignSelf: "flex-end",
      marginTop: -Spacing.md,
    },
    pressed: { opacity: 0.8 },
    topBarLink: { paddingHorizontal: Spacing.xs },
    topBarLinkText: { color: colors.primary },
  });

export default HelpSupportScreen;
