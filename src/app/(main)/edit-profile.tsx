import { updateMeWithImage, type ProfileImageFile } from "@/api/user.api";
import {
  ImagePickerSheet,
  type ImagePickerAction,
} from "@/components/core/profile/ImagePickerSheet";
import { AppButton } from "@/components/ui/AppButton";
import { AppDropdown } from "@/components/ui/AppDropdown";
import { AppInput } from "@/components/ui/AppInput";
import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import UserAvatar from "@/components/ui/UserAvatar";
import { CURRENT_USER_KEY } from "@/hooks/useCurrentUser";
import { CITIES, TARGET_YEARS } from "@/constants/profileOptions";
import { registerSchema } from "@/schema/auth.schema";
import { useAuthStore } from "@/store/authStore";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { showToast } from "@/utils/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

const AVATAR_SIZE = 96;

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7,
};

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
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>(
    {},
  );

  // undefined = unchanged, null = remove current photo
  const [photo, setPhoto] = useState<ProfileImageFile | null | undefined>();
  const hasPhoto =
    photo !== null && Boolean(photo || user?.profileImageUrl?.trim());

  const pickPhoto = async (source: "camera" | "library") => {
    if (source === "camera") {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        showToast({
          type: "error",
          message: "Camera permission is needed to take a photo.",
        });
        return;
      }
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
    if (result.canceled) return;

    const asset = result.assets[0];
    const type = asset.mimeType ?? "image/jpeg";
    setPhoto({
      uri: asset.uri,
      type,
      name: asset.fileName ?? `profile.${type.split("/")[1] ?? "jpg"}`,
    });
  };

  const [pickerVisible, setPickerVisible] = useState(false);

  const handlePickerSelect = (action: ImagePickerAction) => {
    setPickerVisible(false);
    if (action === "remove") {
      setPhoto(null);
      return;
    }
    // Let the sheet finish closing before presenting the native picker (iOS).
    setTimeout(() => pickPhoto(action), 350);
  };

  const handleOnChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: updateMeWithImage,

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

    updateProfile({
      ...result.data,
      image: photo ?? undefined,
      removeProfileImage: photo === null && Boolean(user?.profileImageUrl),
    });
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
          <Pressable
            onPress={() => setPickerVisible(true)}
            disabled={isPending}
            style={styles.avatarWrapper}
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
          >
            <View>
              {photo ? (
                <Image
                  source={{ uri: photo.uri }}
                  style={styles.avatarImage}
                  contentFit="cover"
                />
              ) : (
                <UserAvatar
                  user={
                    photo === null
                      ? { name: user?.name ?? "", profileImageUrl: null }
                      : user
                  }
                  size={AVATAR_SIZE}
                />
              )}
              <View style={styles.cameraBadge}>
                <AppIcon name="Camera" size={16} color={colors.onPrimary} />
              </View>
            </View>
            <AppText style={styles.changePhotoText}>
              {hasPhoto ? "Change photo" : "Add photo"}
            </AppText>
          </Pressable>
          <AppInput
            label="Name"
            value={formData.name}
            onChangeText={(text) => handleOnChange("name", text)}
            placeholder="Name"
            returnKeyType="done"
            error={errors.name}
          />
          <AppInput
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
      <ImagePickerSheet
        visible={pickerVisible}
        canRemove={hasPhoto}
        onSelect={handlePickerSelect}
        onClose={() => setPickerVisible(false)}
      />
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

    avatarWrapper: {
      alignSelf: "center",
      alignItems: "center",
      gap: Spacing.sm,
    },

    avatarImage: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: Radius.full,
      backgroundColor: colors.surface,
    },

    cameraBadge: {
      position: "absolute",
      right: 0,
      bottom: 0,
      width: 32,
      height: 32,
      borderRadius: Radius.full,
      backgroundColor: colors.primary,
      borderWidth: 2,
      borderColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },

    changePhotoText: {
      color: colors.primary,
      fontWeight: "600",
    },

    content: {
      flex: 1,
      gap: Spacing.xxl,
    },
  });

export default EditProfileScreen;
