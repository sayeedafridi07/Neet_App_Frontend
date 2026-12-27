import { sendOtp, verifyOtp } from "@/api/auth.api";
import { AppButton } from "@/components/ui/AppButton";
import { AppText } from "@/components/ui/AppText";
import AppTopBar from "@/components/ui/AppTopBar";
import { useAuthStore } from "@/store/authStore";
import { Spacing, Typography } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { showToast } from "@/utils/toast";
import { useMutation } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { OtpInput, type OtpInputRef } from "react-native-otp-entry";
import { SafeAreaView } from "react-native-safe-area-context";

const OTP_DURATION = 60;

const VerifyOtpScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const router = useRouter();
  const { setTokens, setUser } = useAuthStore((state) => state);
  const { phone, reqId: initialReqId } = useLocalSearchParams<{
    phone: string;
    reqId: string;
  }>();
  const [reqId, setReqId] = useState(initialReqId ?? "");
  const otpInputRef = useRef<OtpInputRef>(null);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(OTP_DURATION);

  // --------------------------------
  // Verify OTP
  // --------------------------------

  const { mutate: verifyOtpMutation, isPending: isVerifyingOtp } = useMutation({
    mutationFn: verifyOtp,

    onSuccess: (response) => {
      const isProfileComplete = response?.data?.user?.profileComplete ?? false;

      if (isProfileComplete) {
        setTokens(
          response?.data?.accessToken ?? null,
          response?.data?.refreshToken ?? null,
        );
        setUser(response?.data?.user ?? null);
        showToast({
          type: "success",
          title: "Success",
          message: response?.message ?? "OTP verified successfully",
        });
      } else {
        setTokens(
          response?.data?.accessToken ?? null,
          response?.data?.refreshToken ?? null,
        );
        router.replace({
          pathname: "/complete-profile",
          params: {
            data: JSON.stringify(response?.data),
          },
        });
        showToast({
          type: "success",
          message: response?.message ?? "OTP verified successfully",
        });
      }
    },

    onError: (error) => {
      console.log("Verify OTP Error:", error);
      otpInputRef.current?.clear();
      setOtp("");
      setError(
        (error as any)?.data?.message ?? "Invalid OTP. Please try again.",
      );
    },
  });

  // --------------------------------
  // Resend OTP
  // --------------------------------

  const { mutate: resendOtpMutation, isPending: isResendingOtp } = useMutation({
    mutationFn: sendOtp,

    onSuccess: (response) => {
      showToast({
        type: "success",
        title: "Success",
        message: response?.message ?? "OTP resent successfully",
      });
      if (response?.data?.reqId) {
        setReqId(response.data.reqId);
      }
      otpInputRef.current?.clear();
      setOtp("");
      setError("");
      setTimer(OTP_DURATION);
    },
  });

  // --------------------------------
  // OTP Countdown
  // --------------------------------

  useEffect(() => {
    if (timer <= 0) {
      return;
    }

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // --------------------------------
  // Auto Verify OTP
  // --------------------------------

  // useEffect(() => {
  //   if (otp.length === 6 && !isVerifyingOtp && !isResendingOtp) {
  //     verifyOtpMutation({
  //       phone,
  //       otp,
  //     });
  //   }
  // }, [otp, phone, isVerifyingOtp, isResendingOtp, verifyOtpMutation]);

  // --------------------------------
  // OTP Change
  // --------------------------------

  const handleOnChange = (text: string) => {
    setOtp(text);

    if (error) {
      setError("");
    }
  };

  // --------------------------------
  // Resend OTP
  // --------------------------------

  const handleResendOtp = () => {
    if (timer > 0 || isResendingOtp || isVerifyingOtp) {
      return;
    }

    setError("");
    resendOtpMutation({
      phone,
    });
  };

  // --------------------------------
  // Verify OTP
  // --------------------------------

  const handleVerifyOtp = () => {
    if (otp.length !== 6 || isVerifyingOtp || isResendingOtp) {
      return;
    }

    verifyOtpMutation({
      reqId,
      otp,
    });
  };

  const formattedTimer = `${String(Math.floor(timer / 60)).padStart(2, "0")}:${String(timer % 60).padStart(2, "0")}`;

  const isLoading = isVerifyingOtp || isResendingOtp;

  return (
    <SafeAreaView style={styles.container}>
      <AppTopBar showBack />

      <KeyboardAvoidingView style={styles.keyboardAvoider} behavior="padding">
        <KeyboardAwareScrollView
          enableOnAndroid
          enableAutomaticScroll={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.content}>
            <View style={styles.headerContainer}>
              <AppText variant="title" style={styles.title}>
                Verify OTP
              </AppText>

              <AppText style={styles.subTitle}>
                We&apos;ve sent a 6-digit verification code to{"\n"}
                <AppText variant="smallBold" style={{ color: colors.primary }}>
                  +91 {phone}
                </AppText>
              </AppText>
            </View>

            <View style={styles.otpSection}>
              <OtpInput
                ref={otpInputRef}
                numberOfDigits={6}
                focusColor={colors.primary}
                autoFocus
                hideStick
                placeholder="******"
                blurOnFilled
                disabled={isLoading}
                type="numeric"
                secureTextEntry={false}
                focusStickBlinkingDuration={500}
                onTextChange={handleOnChange}
                textInputProps={{
                  caretHidden: true,
                  autoComplete: "sms-otp",
                  textContentType: "oneTimeCode",
                }}
                textProps={{
                  allowFontScaling: false,
                }}
                theme={{
                  containerStyle: styles.otpContainer,
                  pinCodeContainerStyle: error
                    ? styles.errorPinCodeContainer
                    : styles.pinCodeContainer,
                  pinCodeTextStyle: styles.pinCodeText,
                  focusStickStyle: styles.focusStick,
                  focusedPinCodeContainerStyle: error
                    ? styles.errorPinCodeContainer
                    : styles.activePinCodeContainer,
                  placeholderTextStyle: styles.placeholderText,
                  disabledPinCodeContainerStyle:
                    styles.disabledPinCodeContainer,
                }}
              />
            </View>

            <View style={styles.resendContainer}>
              <AppText style={styles.resendText}>
                Didn&apos;t receive the OTP?
              </AppText>

              {timer > 0 ? (
                <AppText style={styles.timer}>
                  Resend in {formattedTimer}
                </AppText>
              ) : (
                <AppText
                  variant="smallBold"
                  style={styles.resendButton}
                  disabled={isLoading}
                  onPress={handleResendOtp}
                >
                  {isResendingOtp ? "Sending..." : "Resend OTP"}
                </AppText>
              )}
            </View>
          </View>
        </KeyboardAwareScrollView>

        <View style={styles.footer}>
          <AppButton
            size="large"
            loading={isVerifyingOtp}
            disabled={otp.length !== 6 || isResendingOtp}
            onPress={handleVerifyOtp}
          >
            Verify OTP
          </AppButton>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default VerifyOtpScreen;

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.lg,
    },

    content: {
      gap: Spacing.xxxl,
      paddingTop: Spacing.section,
    },

    keyboardAvoider: {
      flex: 1,
    },

    footer: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
    },

    headerContainer: {
      gap: Spacing.sm,
    },

    title: {
      color: colors.primary,
    },

    subTitle: {
      color: colors.text,
    },

    otpSection: {
      gap: Spacing.sm,
    },

    otpContainer: {
      width: "100%",
    },

    pinCodeContainer: {
      borderColor: colors.border,
    },

    errorPinCodeContainer: {
      borderColor: colors.error,
    },

    pinCodeText: {
      ...Typography.subtitle,
      color: colors.primary,
    },

    focusStick: {
      backgroundColor: colors.primary,
    },

    activePinCodeContainer: {
      borderColor: colors.primary,
    },

    placeholderText: {
      color: colors.textMuted,
    },

    disabledPinCodeContainer: {
      opacity: 0.5,
    },

    resendContainer: {
      alignItems: "center",
      gap: Spacing.xs,
    },

    resendText: {
      color: colors.text,
    },

    timer: {
      color: colors.textMuted,
    },

    resendButton: {
      color: colors.primary,
    },
  });
