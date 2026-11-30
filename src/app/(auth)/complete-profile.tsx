import { register } from "@/api/auth.api";
import { AppButton } from "@/components/ui/AppButton";
import { AppInput } from "@/components/ui/AppInput";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { registerSchema } from "@/schema/auth.schema";
import { useAuthStore } from "@/store/authStore";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Keyboard, StyleSheet, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

const CompleteProfile = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { setUser } = useAuthStore((state) => state);
  const [formData, setFormData] = useState({
    name: "",
    city: "",
    schoolName: "",
    targetYear: "",
  });
  const schoolRef = useRef<TextInput>(null);
  const cityRef = useRef<TextInput>(null);
  const targetYearRef = useRef<TextInput>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof formData, string | undefined>>
  >({});

  const handleOnChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
    }));
  };

  const { mutate: registerMutation, isPending } = useMutation({
    mutationFn: register,

    onSuccess: (response) => {
      setUser(response.data);
    },
  });

  const handleSubmit = () => {
    const payload = {
      ...formData,
      targetYear: formData.targetYear ? Number(formData.targetYear) : undefined,
    };
    const result = registerSchema.safeParse(payload);

    // Hide keyboard
    Keyboard.dismiss();

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof typeof formData, string>> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof typeof formData;
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    registerMutation(result.data);
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppTopBar showBack />
      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={20}
        keyboardDismissMode="interactive"
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.content}>
          <View style={styles.headerContainer}>
            <AppText variant="title" style={styles.title}>
              Complete Your Profile
            </AppText>
            <AppText style={styles.title}>
              Let&apos;s personalize your learning experience.
            </AppText>
          </View>

          <AppInput
            label="Name"
            value={formData.name}
            onChangeText={(text) => handleOnChange("name", text)}
            placeholder="Name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => schoolRef.current?.focus()}
            error={errors?.name}
          />
          <AppInput
            ref={schoolRef}
            label="School Name"
            value={formData.schoolName}
            onChangeText={(text) => handleOnChange("schoolName", text)}
            placeholder="School Name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => cityRef.current?.focus()}
            error={errors?.schoolName}
          />
          <AppInput
            ref={cityRef}
            label="City"
            value={formData.city}
            onChangeText={(text) => handleOnChange("city", text)}
            placeholder="City"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => targetYearRef.current?.focus()}
            error={errors?.city}
          />
          <AppInput
            ref={targetYearRef}
            label="Target Year"
            value={formData.targetYear}
            onChangeText={(text) => handleOnChange("targetYear", text)}
            placeholder="Target Year"
            keyboardType="number-pad"
            maxLength={4}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            error={errors?.targetYear}
          />
        </View>
        <AppButton
          size="large"
          loading={isPending}
          disabled={isPending}
          onPress={handleSubmit}
        >
          Continue
        </AppButton>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    contentContainer: {
      flexGrow: 1,
      padding: Spacing.lg,
      gap: Spacing.xxl,
    },

    content: {
      flex: 1,
      gap: Spacing.xxl,
    },

    headerContainer: {
      gap: Spacing.sm,
    },

    title: {
      color: colors.text,
      textAlign: "center",
    },
  });

export default CompleteProfile;
