import { sendOtp } from "@/api/auth.api";
import { AppButton } from "@/components/ui/AppButton";
import { AppInput } from "@/components/ui/AppInput";
import { AppText } from "@/components/ui/AppText";
import { currentApp } from "@/config/currentApp";
import { APP_VERSION } from "@/constants";
import { LOGIN_ILLUSTRATION, WIDE_LOGOS } from "@/constants/logos";
import { mobileSchema } from "@/schema/auth.schema";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { openPrivacyPolicy, openTerms } from "@/utils/appLinks";
import { showToast } from "@/utils/toast";
import { useMutation } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, StyleSheet, useWindowDimensions, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

const SendOtpScreen = () => {
  const { colors, theme } = useTheme();
  const styles = createStyles(colors);
  const { height: windowHeight } = useWindowDimensions();
  const [partnerWidth, setPartnerWidth] = useState(0);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const { mutate: sendOtpMutation, isPending: isSendingOtp } = useMutation({
    mutationFn: sendOtp,

    onSuccess: (response) => {
      showToast({
        type: "success",
        title: "Success",
        message: response?.message ?? "OTP sent successfully",
      });

      // Navigate to OTP screen
      router.push({
        pathname: "/verify-otp",
        params: {
          phone,
          reqId: response?.data?.reqId ?? "",
        },
      });
    },
  });

  const handleOnChange = (text: string) => {
    setPhone(text);

    if (error) {
      setError("");
    }
  };

  const handleSendOtp = () => {
    // Validate phone number
    const result = mobileSchema.safeParse({
      phone,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid phone number");
      return;
    }

    // Hide keyboard
    Keyboard.dismiss();

    // Send OTP
    sendOtpMutation({
      phone,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={20}
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={[styles.illustrationContainer, { height: windowHeight * 0.3 }]}
        >
          <Image
            source={LOGIN_ILLUSTRATION}
            style={styles.illustration}
            contentFit="cover"
            contentPosition="center"
          />
          {/* Top wave edge */}
          <Svg
            pointerEvents="none"
            style={styles.illustrationTopWave}
            viewBox="0 0 400 40"
            preserveAspectRatio="none"
          >
            <Path
              d="M0 0 L400 0 L400 18 C 330 34, 250 10, 180 20 C 110 30, 50 28, 0 14 Z"
              fill={colors.background}
            />
          </Svg>
          {/* Wave edge blending illustration into the background */}
          <Svg
            pointerEvents="none"
            style={styles.illustrationWave}
            viewBox="0 0 400 60"
            preserveAspectRatio="none"
          >
            <Path
              d="M0 35 C 90 0, 180 0, 260 25 C 320 45, 370 40, 400 20 L400 60 L0 60 Z"
              fill={colors.background}
            />
          </Svg>
        </View>

        <View style={styles.content}>
          <View style={styles.header}>
            <Image
              source={WIDE_LOGOS[theme]}
              style={styles.logo}
              contentFit="contain"
            />
            <View style={styles.taglineContainer}>
              <AppText variant="title" style={styles.title}>
                Your {currentApp.exam.toUpperCase()} and Board
              </AppText>
              {/* "partner" sits beside "preparation" with its underline below it */}
              <View style={styles.partnerRow}>
                <AppText variant="title" style={styles.title}>
                  preparation{" "}
                </AppText>
                <View style={styles.partnerWrap}>
                  <AppText
                    variant="title"
                    style={styles.title}
                    onLayout={(e) =>
                      setPartnerWidth(e.nativeEvent.layout.width)
                    }
                  >
                    partner
                  </AppText>
                  {partnerWidth > 0 && (
                    <Svg
                      width={partnerWidth}
                      height={8}
                      viewBox="0 0 100 8"
                      preserveAspectRatio="none"
                    >
                      <Path
                        d="M3 6 C 30 2.5, 65 1.5, 97 3"
                        stroke={colors.primary}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        fill="none"
                      />
                    </Svg>
                  )}
                </View>
              </View>
            </View>
            <AppText style={styles.subtitle}>
              Learn • Practice • Revise • Succeed
            </AppText>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.countryContainer}>
              <AppText style={styles.countryText}>🇮🇳</AppText>
              <AppText style={styles.countryText}>+91</AppText>
            </View>

            <AppInput
              containerStyle={styles.phoneInput}
              value={phone}
              placeholder="10-digit mobile number"
              onChangeText={handleOnChange}
              maxLength={10}
              error={error}
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.actions}>
            <AppButton
              size="large"
              loading={isSendingOtp}
              disabled={isSendingOtp}
              onPress={handleSendOtp}
              onLongPress={() => router.push("/complete-profile")}
            >
              Continue
            </AppButton>
          </View>
        </View>

        <View style={styles.footer}>
          <AppText style={styles.termsText} variant="small">
            By continuing, you agree to our{" "}
            <AppText
              style={styles.termsLink}
              variant="link"
              onPress={openTerms}
            >
              Terms
            </AppText>
            {" & "}
            <AppText
              style={styles.termsLink}
              variant="link"
              onPress={openPrivacyPolicy}
            >
              Privacy Policy
            </AppText>
            .
          </AppText>
          <AppText variant="small" style={styles.versionText}>
            {APP_VERSION}
          </AppText>
        </View>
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

    content: {
      flex: 1,
      gap: Spacing.xxxl,
      paddingHorizontal: Spacing.lg,
    },

    scrollContent: {
      flexGrow: 1,
      paddingBottom: Spacing.lg,
    },

    illustrationContainer: {
      width: "100%",
    },

    illustration: {
      width: "100%",
      height: "100%",
    },

    illustrationWave: {
      position: "absolute",
      bottom: -1,
      left: 0,
      right: 0,
      height: 50,
    },

    illustrationTopWave: {
      position: "absolute",
      top: -1,
      left: 0,
      right: 0,
      height: 36,
    },

    header: {
      alignItems: "center",
      gap: Spacing.md,
    },

    logo: {
      width: "70%",
      aspectRatio: 2172 / 724,
    },

    taglineContainer: {
      alignItems: "center",
      width: "80%",
    },

    title: {
      color: colors.text,
      textAlign: "center",
    },

    partnerRow: {
      flexDirection: "row",
      alignItems: "flex-start",
    },

    partnerWrap: {
      alignItems: "center",
    },

    subtitle: {
      color: colors.text,
      textAlign: "center",
      opacity: 0.6,
    },

    inputRow: {
      flexDirection: "row",
      gap: Spacing.sm,
    },

    phoneInput: {
      flex: 1,
    },

    countryContainer: {
      height: Spacing.input,
      borderWidth: 1,
      borderRadius: Radius.md,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.xs,
      paddingHorizontal: Spacing.sm,
    },

    countryText: {
      color: colors.text,
    },

    footer: {
      gap: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.xl,
    },

    actions: {
      gap: Spacing.md,
    },

    termsText: {
      color: colors.text,
      textAlign: "center",
    },

    termsLink: {
      color: colors.primary,
      textDecorationLine: "underline",
    },

    versionText: {
      color: colors.text,
      textAlign: "center",
      opacity: 0.4,
      letterSpacing: 1,
    },
  });

export default SendOtpScreen;
