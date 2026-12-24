import { currentApp } from "@/config/currentApp";

type AppContent = {
  /** Subscription screen subtitle under the brand. */
  premiumTagline: string;
  /** Subscription screen benefit checklist. */
  premiumBenefits: string[];
  /** Short pitch for "Unlock Premium" banners. */
  premiumDescription: string;
  /** Test Series premium banner. */
  testSeriesDescription: string;
};

const CONTENT_BY_EXAM: Record<typeof currentApp.exam, AppContent> = {
  neet: {
    premiumTagline: "Unlock everything you need to crack NEET",
    premiumBenefits: [
      "Biology audio lectures, class 11 & 12",
      "Unlimited chapter-wise MCQ practice",
      "High-yield NCERT chapter keyterms",
      "Track weak chapters and progress",
    ],
    premiumDescription:
      "Get audio lectures, unlimited MCQ practice and chapter keyterms.",
    testSeriesDescription: "Get exam-ready with full-length NEET mock tests.",
  },
  jee: {
    premiumTagline: "Unlock everything you need to crack JEE",
    premiumBenefits: [
      "Unlimited chapter-wise practice questions",
      "Full-length mock tests",
      "Track weak chapters and progress",
    ],
    premiumDescription:
      "Get unlimited chapter-wise practice and track your weak chapters.",
    testSeriesDescription: "Get exam-ready with full-length JEE mock tests.",
  },
};

export const APP_CONTENT = CONTENT_BY_EXAM[currentApp.exam];
