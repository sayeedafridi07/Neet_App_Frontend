import { currentApp } from "@/config/currentApp";

// Images must be required statically, so every variant is listed here.
const LOGOS = {
  "neet-en": { light: require("../assets/branding/neet-en/logo.png"), dark: require("../assets/branding/neet-en/logo-dark.png") },
  "neet-gu": { light: require("../assets/branding/neet-gu/logo.png"), dark: require("../assets/branding/neet-gu/logo-dark.png") },
  "neet-hi": { light: require("../assets/branding/neet-hi/logo.png"), dark: require("../assets/branding/neet-hi/logo-dark.png") },
  "jee-en": { light: require("../assets/branding/jee-en/logo.png"), dark: require("../assets/branding/jee-en/logo-dark.png") },
  "jee-gu": { light: require("../assets/branding/jee-gu/logo.png"), dark: require("../assets/branding/jee-gu/logo-dark.png") },
  "jee-hi": { light: require("../assets/branding/jee-hi/logo.png"), dark: require("../assets/branding/jee-hi/logo-dark.png") },
};

/** Wide logo per theme for the current app variant: the dark one has light "Gemi" text. */
export const WIDE_LOGOS = LOGOS[currentApp.slug];

// Login screen illustration per exam.
const LOGIN_ILLUSTRATIONS = {
  neet: require("../assets/branding/illustrations/login_neet.webp"),
  jee: require("../assets/branding/illustrations/login_jee.webp"),
};

export const LOGIN_ILLUSTRATION = LOGIN_ILLUSTRATIONS[currentApp.exam];
