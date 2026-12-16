import { updateMe } from "@/api/user.api";
import { AppButton } from "@/components/ui/AppButton";
import { AppDropdown } from "@/components/ui/AppDropdown";
import { AppInput } from "@/components/ui/AppInput";
import AppTopBar from "@/components/ui/AppTopBar";
import { CURRENT_USER_KEY } from "@/hooks/useCurrentUser";
import { CITIES, TARGET_YEARS } from "@/constants/profileOptions";
import { registerSchema } from "@/schema/auth.schema";
import { useAuthStore } from "@/store/authStore";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { showToast } from "@/utils/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Keyboard, StyleSheet, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

type FormData = {
  name: string;
  city: string;
  schoolName: string;
  targetYear: string;
};

const EditProfileScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore((state) => state);
  const [formData, setFormData] = useState<FormData>({
    name: user?.name ?? "",
    city: user?.city ?? "",
    schoolName: user?.schoolName ?? "",
    targetYear: user?.targetYear ? String(user.targetYear) : "",
  });
  const schoolRef = useRef<TextInput>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>(
    {},
  );

  const handleOnChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: updateMe,

    onSuccess: (response) => {
      // Keep premium status etc. if the response omits it
      if (response?.data) setUser({ ...user, ...response.data });
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_KEY });
      showToast({
        type: "success",
        message: response?.message ?? "Profile updated successfully",
      });
      router.back();
    },

    onError: (error) => {
      showToast({
        type: "error",
        message:
          (error as any)?.data?.message ??
          "Couldn't update your profile. Please try again.",
      });
    },
  });

  const handleSubmit = () => {
    Keyboard.dismiss();

    const payload = {
      ...formData,
      targetYear: formData.targetYear ? Number(formData.targetYear) : undefined,
    };
    const result = registerSchema.safeParse(payload);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof FormData, string>> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof FormData;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    updateProfile(result.data);
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppTopBar title="Edit Profile" />
      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={20}
        keyboardDismissMode="interactive"
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.content}>
          <AppInput
            label="Name"
            value={formData.name}
            onChangeText={(text) => handleOnChange("name", text)}
            placeholder="Name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => schoolRef.current?.focus()}
            error={errors.name}
          />
          <AppInput
            ref={schoolRef}
            label="School Name"
            value={formData.schoolName}
            onChangeText={(text) => handleOnChange("schoolName", text)}
            placeholder="School Name"
            returnKeyType="done"
            error={errors.schoolName}
          />
          <AppDropdown
            label="City"
            value={formData.city}
            options={CITIES}
            onChange={(value) => handleOnChange("city", value)}
            placeholder="Select your city"
            searchable
            allowCustom
            error={errors.city}
          />
          <AppDropdown
            label="Target Year"
            value={formData.targetYear}
            options={TARGET_YEARS}
            onChange={(value) => handleOnChange("targetYear", value)}
            placeholder="Select target year"
            error={errors.targetYear}
          />
        </View>
        <AppButton
          size="large"
          loading={isPending}
          disabled={isPending}
          onPress={handleSubmit}
        >
          Save Changes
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
  });

export default EditProfileScreen;
