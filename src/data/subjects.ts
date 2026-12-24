import { currentApp } from "@/config/currentApp";
import type { ApiSubject, Subject, SubjectKey, SubjectMeta } from "@/types";

type LocalizedText = Record<typeof currentApp.language, string>;

const EXAM = currentApp.exam.toUpperCase();

// "{subject}" is replaced with the subject title where the text is rendered
const LISTEN_TEXT: LocalizedText = {
  en: "Listen, revise and practise {subject} your way",
  hi: "अपने तरीके से {subject} सुनें, दोहराएँ और अभ्यास करें",
  gu: "તમારી રીતે {subject} સાંભળો, રિવિઝન કરો અને પ્રેક્ટિસ કરો",
};
const PRACTICE_TEXT: LocalizedText = {
  en: `Sharpen your {subject} for ${EXAM} with practice MCQs`,
  hi: `MCQ अभ्यास से ${EXAM} के लिए {subject} में पकड़ मज़बूत करें`,
  gu: `MCQ પ્રેક્ટિસથી ${EXAM} માટે {subject} પર પકડ મજબૂત કરો`,
};
const DEFAULT_TEXT: LocalizedText = {
  en: "Practise {subject} your way",
  hi: "अपने तरीके से {subject} का अभ्यास करें",
  gu: "તમારી રીતે {subject}ની પ્રેક્ટિસ કરો",
};

const TAGLINES: Record<SubjectKey, LocalizedText> = {
  biology: {
    en: "Botany · Zoology",
    hi: "वनस्पति विज्ञान · प्राणी विज्ञान",
    gu: "વનસ્પતિશાસ્ત્ર · પ્રાણીશાસ્ત્ર",
  },
  chemistry: {
    en: "Physical · Organic · Inorganic",
    hi: "भौतिक · कार्बनिक · अकार्बनिक",
    gu: "ભૌતિક · કાર્બનિક · અકાર્બનિક",
  },
  physics: {
    en: "Mechanics · Optics · Modern",
    hi: "यांत्रिकी · प्रकाशिकी · आधुनिक",
    gu: "યંત્રશાસ્ત્ર · પ્રકાશશાસ્ત્ર · આધુનિક",
  },
  maths: {
    en: "Algebra · Calculus · Geometry",
    hi: "बीजगणित · कलन · ज्यामिति",
    gu: "બીજગણિત · કલનશાસ્ત્ર · ભૂમિતિ",
  },
};

// Card visuals per subject — everything else comes from the API
const SUBJECT_META: Record<SubjectKey, SubjectMeta> = {
  biology: {
    tagline: TAGLINES.biology[currentApp.language],
    learnText: LISTEN_TEXT[currentApp.language],
    color: "#1D5FBF",
    icon: "Dna",
  },
  chemistry: {
    tagline: TAGLINES.chemistry[currentApp.language],
    learnText: PRACTICE_TEXT[currentApp.language],
    color: "#C2410C",
    icon: "FlaskConical",
  },
  physics: {
    tagline: TAGLINES.physics[currentApp.language],
    learnText: PRACTICE_TEXT[currentApp.language],
    color: "#5038A0",
    icon: "Atom",
  },
  maths: {
    tagline: TAGLINES.maths[currentApp.language],
    learnText: PRACTICE_TEXT[currentApp.language],
    color: "#BE185D",
    icon: "Sigma",
  },
};

// Fallback visuals for subjects the app doesn't know about yet
const DEFAULT_META: SubjectMeta = {
  tagline: "",
  learnText: DEFAULT_TEXT[currentApp.language],
  color: currentApp.primaryColor,
  icon: "BookOpen",
};

// Slugs differ per app language. Write them without spaces or hyphens: both are
// stripped before the lookup. Not needed once the API sends a stable `key`.
const SLUG_TO_KEY: Partial<Record<string, SubjectKey>> = {
  biology: "biology",
  "जीवविज्ञान": "biology",
  "જીવવિજ્ઞાન": "biology",

  chemistry: "chemistry",
  "रसायनविज्ञान": "chemistry",
  "रसायनशास्त्र": "chemistry",
  "રસાયણવિજ્ઞાન": "chemistry",
  "રસાયણશાસ્ત્ર": "chemistry",

  physics: "physics",
  "भौतिकी": "physics",
  "भौतिकविज्ञान": "physics",
  "ભૌતિકવિજ્ઞાન": "physics",

  math: "maths",
  maths: "maths",
  mathematics: "maths",
  "गणित": "maths",
  "ગણિત": "maths",
};

const normalizeSlug = (slug = "") =>
  slug.normalize("NFC").toLowerCase().replace(/[\s_-]+/g, "");

/** Local visuals for a subject, from the API `key` if sent, else its slug. */
export const getSubjectMeta = (
  slug?: string,
  key?: SubjectKey,
): SubjectMeta => {
  const subjectKey = key ?? SLUG_TO_KEY[normalizeSlug(slug)];
  return (subjectKey && SUBJECT_META[subjectKey]) ?? DEFAULT_META;
};

/** Merge an API subject with its local visual metadata (color, icon, tagline). */
export const toSubject = (api: ApiSubject): Subject => ({
  ...getSubjectMeta(api.slug, api.key),
  id: api.id,
  slug: api.slug,
  title: api.name,
  counts: api.counts,
});
