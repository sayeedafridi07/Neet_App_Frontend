// Central list of app variants. Selected at build time via the APP_VARIANT env var
// (see app.config.ts). Keep this file free of React Native imports: app.config.ts loads it in Node.

export type AppVariant =
  | "neet-en"
  | "neet-gu"
  | "neet-hi"
  | "jee-en"
  | "jee-gu"
  | "jee-hi";

export type AppConfig = {
  name: string;
  brand: string; // short product name shown in the UI, e.g. GemiNeet
  slug: AppVariant;
  exam: "neet" | "jee";
  language: "en" | "gu" | "hi";
  bundleId: string; // Android package and iOS bundle identifier
  primaryColor: string;
};

const NEET_BLUE = "#2383E2";
const JEE_ORANGE = "#EA580C";

export const APPS: Record<AppVariant, AppConfig> = {
  "neet-en": {
    name: "GemiNeet",
    brand: "GemiNeet",
    slug: "neet-en",
    exam: "neet",
    language: "en",
    bundleId: "in.gemineet.en",
    primaryColor: NEET_BLUE,
  },
  "neet-gu": {
    name: "GemiNeet Gujarati",
    brand: "GemiNeet",
    slug: "neet-gu",
    exam: "neet",
    language: "gu",
    bundleId: "in.gemineet.gu",
    primaryColor: NEET_BLUE,
  },
  "neet-hi": {
    name: "GemiNeet Hindi",
    brand: "GemiNeet",
    slug: "neet-hi",
    exam: "neet",
    language: "hi",
    bundleId: "in.gemineet.hi",
    primaryColor: NEET_BLUE,
  },
  "jee-en": {
    name: "GemiJEE",
    brand: "GemiJEE",
    slug: "jee-en",
    exam: "jee",
    language: "en",
    bundleId: "in.gemijee.en",
    primaryColor: JEE_ORANGE,
  },
  "jee-gu": {
    name: "GemiJEE Gujarati",
    brand: "GemiJEE",
    slug: "jee-gu",
    exam: "jee",
    language: "gu",
    bundleId: "in.gemijee.gu",
    primaryColor: JEE_ORANGE,
  },
  "jee-hi": {
    name: "GemiJEE Hindi",
    brand: "GemiJEE",
    slug: "jee-hi",
    exam: "jee",
    language: "hi",
    bundleId: "in.gemijee.hi",
    primaryColor: JEE_ORANGE,
  },
};

// Per-variant artwork lives in src/assets/branding/<slug>/ (icon.png, logo.png, logo-dark.png).
export const brandingPath = (
  variant: AppVariant,
  file: "icon.png" | "logo.png" | "logo-dark.png",
) => `./src/assets/branding/${variant}/${file}`;
