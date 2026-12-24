import { Linking, Share } from "react-native";

import { currentApp } from "@/config/currentApp";

const ANDROID_PACKAGE = currentApp.bundleId;
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
const SHARE_MESSAGE = `Preparing for ${currentApp.exam.toUpperCase()}? Try the ${currentApp.brand} app: ${PLAY_STORE_URL}`;

export const shareApp = () =>
  Share.share({ message: SHARE_MESSAGE }).catch(() => {});

// Opens the Play Store app directly; falls back to the web listing if it's unavailable.
export const rateApp = () =>
  Linking.openURL(`market://details?id=${ANDROID_PACKAGE}`).catch(() =>
    Linking.openURL(PLAY_STORE_URL).catch(() => {}),
  );

export const TERMS_URL = "https://gemineet.in/terms";
export const PRIVACY_POLICY_URL = "https://gemineet.in/privacy-policy";

export const openTerms = () => Linking.openURL(TERMS_URL).catch(() => {});
export const openPrivacyPolicy = () =>
  Linking.openURL(PRIVACY_POLICY_URL).catch(() => {});
