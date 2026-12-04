/**
 * Mock /analytics backend — delete once the real endpoints ship
 * (and set USE_ANALYTICS_MOCKS = false in analytics.api.ts).
 *
 * Every response is aggregated from one deterministic list of practice
 * attempts, so overview, subject, chapter and trend numbers always agree with
 * each other for any filter combination.
 */
import { getClasses } from "@/api/classes.api";
import { getSubjects as fetchSubjects } from "@/api/subjects.api";
import type {
  AnalyticsOverview,
  AnalyticsParams,
  AnalyticsSubjectRef,
  AnswerBreakdown,
  ApiResponse,
  ChapterAnalytics,
  ChaptersAnalyticsData,
  SubjectAnalytics,
  SubjectsAnalyticsData,
  TrendGroupBy,
  TrendParams,
  TrendPoint,
  TrendsData,
} from "@/types";

/**
 * Switch to preview UI states:
 *  - "active":  a student with a few months of practice
 *  - "new":     no practice history (empty states)
 *  - "error":   every request fails
 *  - "partial": overview + subjects load, trends fail
 */
type MockScenario = "active" | "new" | "error" | "partial";
const MOCK_SCENARIO = "active" as MockScenario;

const MARKS = { correct: 4, wrong: -1 };
const HISTORY_DAYS = 150;
const DAY_MS = 24 * 60 * 60 * 1000;

// ─── Catalog ────────────────────────────────────────────────────────────────

type Level = 11 | 12;
type Slug = "physics" | "chemistry" | "biology";

const SUBJECT_NAMES: Record<Slug, string> = {
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
};

const CHAPTER_NAMES: Record<Slug, Record<Level, string[]>> = {
  physics: {
    11: [
      "Units and Measurements",
      "Motion in a Straight Line",
      "Motion in a Plane",
      "Laws of Motion",
      "Work, Energy and Power",
      "System of Particles and Rotational Motion",
      "Gravitation",
      "Mechanical Properties of Solids",
      "Mechanical Properties of Fluids",
      "Thermal Properties of Matter",
      "Thermodynamics",
      "Kinetic Theory",
      "Oscillations",
      "Waves",
    ],
    12: [
      "Electric Charges and Fields",
      "Electrostatic Potential and Capacitance",
      "Current Electricity",
      "Moving Charges and Magnetism",
      "Magnetism and Matter",
      "Electromagnetic Induction",
      "Alternating Current",
      "Electromagnetic Waves",
      "Ray Optics and Optical Instruments",
      "Wave Optics",
      "Dual Nature of Radiation and Matter",
      "Atoms",
      "Nuclei",
      "Semiconductor Electronics",
    ],
  },
  chemistry: {
    11: [
      "Some Basic Concepts of Chemistry",
      "Structure of Atom",
      "Classification of Elements and Periodicity",
      "Chemical Bonding and Molecular Structure",
      "Thermodynamics",
      "Equilibrium",
      "Redox Reactions",
      "Organic Chemistry: Basic Principles",
      "Hydrocarbons",
    ],
    12: [
      "Solutions",
      "Electrochemistry",
      "Chemical Kinetics",
      "The d- and f-Block Elements",
      "Coordination Compounds",
      "Haloalkanes and Haloarenes",
      "Alcohols, Phenols and Ethers",
      "Aldehydes, Ketones and Carboxylic Acids",
      "Amines",
      "Biomolecules",
    ],
  },
  biology: {
    11: [
      "The Living World",
      "Biological Classification",
      "Plant Kingdom",
      "Animal Kingdom",
      "Morphology of Flowering Plants",
      "Anatomy of Flowering Plants",
      "Structural Organisation in Animals",
      "Cell: The Unit of Life",
      "Biomolecules",
      "Cell Cycle and Cell Division",
      "Photosynthesis in Higher Plants",
      "Respiration in Plants",
      "Plant Growth and Development",
      "Breathing and Exchange of Gases",
      "Body Fluids and Circulation",
      "Excretory Products and their Elimination",
      "Locomotion and Movement",
      "Neural Control and Coordination",
      "Chemical Coordination and Integration",
    ],
    12: [
      "Sexual Reproduction in Flowering Plants",
      "Human Reproduction",
      "Reproductive Health",
      "Principles of Inheritance and Variation",
      "Molecular Basis of Inheritance",
      "Evolution",
      "Human Health and Disease",
      "Microbes in Human Welfare",
      "Biotechnology: Principles and Processes",
      "Biotechnology and its Applications",
      "Organisms and Populations",
      "Ecosystem",
      "Biodiversity and Conservation",
    ],
  },
};

interface MockChapter {
  id: string;
  name: string;
  order: number;
  slug: Slug;
  level: Level;
  totalSets: number;
  questionsPerSet: number;
}

interface MockAttempt {
  chapter: MockChapter;
  date: number; // epoch ms
  setNumber: number;
  correct: number;
  wrong: number;
  skipped: number;
}

// Deterministic PRNG so the mock student looks the same on every launch
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

let cache: { chapters: MockChapter[]; attempts: MockAttempt[] } | undefined;

const buildDataset = () => {
  if (cache) return cache;
  const rand = mulberry32(2026);
  const randInt = (min: number, max: number) =>
    min + Math.floor(rand() * (max - min + 1));
  const now = Date.now();

  const chapters: MockChapter[] = [];
  const attempts: MockAttempt[] = [];

  (Object.keys(CHAPTER_NAMES) as Slug[]).forEach((slug) => {
    ([11, 12] as Level[]).forEach((level) => {
      CHAPTER_NAMES[slug][level].forEach((name, i) => {
        const featured = name === "Human Reproduction";
        const chapter: MockChapter = {
          id: `mock-${slug}-${level}-${i + 1}`,
          name,
          order: i + 1,
          slug,
          level,
          totalSets: featured ? 20 : randInt(8, 20),
          questionsPerSet: featured ? 50 : [25, 30, 50][randInt(0, 2)],
        };
        chapters.push(chapter);

        // Engagement: ~35% untouched, ~10% barely started, rest practised
        const r = rand();
        if (!featured && r < 0.35) return;
        const light = !featured && r < 0.45;
        const attemptCount = featured ? 2 : light ? 1 : randInt(2, 7);
        // Biology is the student's strongest subject, Physics the weakest
        const base = { biology: 0.72, chemistry: 0.62, physics: 0.5 }[slug];
        const skill = featured ? 0.83 : base + (rand() - 0.5) * 0.4;

        const doneSets: number[] = [];
        for (let a = 0; a < attemptCount; a++) {
          // Skewed towards recent days so short periods have data
          const daysAgo = Math.floor(HISTORY_DAYS * Math.pow(rand(), 1.7));
          const repeat = doneSets.length > 0 && rand() < 0.2;
          const setNumber = repeat
            ? doneSets[randInt(0, doneSets.length - 1)]
            : Math.min(doneSets.length + 1, chapter.totalSets);
          if (!repeat) doneSets.push(setNumber);

          const answered = light
            ? randInt(6, 14)
            : featured
              ? 45
              : Math.round(chapter.questionsPerSet * (0.75 + rand() * 0.25));
          // Accuracy improves slightly towards today
          const improvement = 0.08 * (1 - daysAgo / HISTORY_DAYS);
          const p = Math.min(
            0.97,
            Math.max(0.15, skill + improvement + (rand() - 0.5) * 0.12),
          );
          const correct = featured
            ? [38, 37][a]
            : Math.round(answered * p);
          attempts.push({
            chapter,
            date: startOfDay(now - daysAgo * DAY_MS) + randInt(8, 22) * 3600000,
            setNumber,
            correct,
            wrong: answered - correct,
            skipped: chapter.questionsPerSet - answered,
          });
        }
      });
    });
  });

  cache = { chapters, attempts };
  return cache;
};

// ─── Real id resolution ─────────────────────────────────────────────────────
// The mock reuses the app's real subject and class ids, so navigation (e.g.
// "Start Practising" → MCQ practice) and class filters work end to end.

interface Refs {
  subjectIdBySlug: Partial<Record<Slug, string>>;
  levelByClassId: Record<string, Level>;
}

let refsPromise: Promise<Refs> | undefined;

const resolveRefs = () => {
  refsPromise ??= Promise.all([
    fetchSubjects().catch(() => null),
    getClasses().catch(() => null),
  ]).then(([subjects, classes]) => {
    const refs: Refs = { subjectIdBySlug: {}, levelByClassId: {} };
    subjects?.data?.subjects.forEach((s) => {
      if (s.slug in SUBJECT_NAMES) refs.subjectIdBySlug[s.slug as Slug] = s.id;
    });
    classes?.data?.classes.forEach((c) => {
      const level = c.name.match(/1[12]/)?.[0];
      if (level) refs.levelByClassId[c.id] = Number(level) as Level;
    });
    // Don't cache a failed lookup
    if (!subjects || !classes) refsPromise = undefined;
    return refs;
  });
  return refsPromise;
};

const subjectRef = (slug: Slug, refs: Refs): AnalyticsSubjectRef => ({
  id: refs.subjectIdBySlug[slug] ?? `mock-subject-${slug}`,
  name: SUBJECT_NAMES[slug],
  slug,
});

const slugForSubjectId = (subjectId: string | undefined, refs: Refs) => {
  if (!subjectId) return undefined;
  return (Object.keys(SUBJECT_NAMES) as Slug[]).find(
    (slug) => subjectRef(slug, refs).id === subjectId,
  );
};

const levelForClassId = (classId: string | undefined, refs: Refs) => {
  if (!classId) return undefined;
  return (
    refs.levelByClassId[classId] ??
    (Number(classId.match(/1[12]/)?.[0]) as Level | undefined) ??
    undefined
  );
};

// ─── Aggregation ────────────────────────────────────────────────────────────

const periodStart = (period: AnalyticsParams["period"]) => {
  const days = { "7d": 7, "30d": 30, "90d": 90, all: null }[period];
  return days === null
    ? 0
    : startOfDay(Date.now() - (days - 1) * DAY_MS);
};

const accuracyOf = (a: AnswerBreakdown) =>
  a.correct + a.wrong > 0 ? (a.correct / (a.correct + a.wrong)) * 100 : null;

const summarise = (attempts: MockAttempt[]) => {
  const answers: AnswerBreakdown = { correct: 0, wrong: 0, skipped: 0 };
  const sets = new Set<string>();
  let maxMarks = 0;
  for (const a of attempts) {
    answers.correct += a.correct;
    answers.wrong += a.wrong;
    answers.skipped += a.skipped;
    sets.add(`${a.chapter.id}#${a.setNumber}`);
    maxMarks += (a.correct + a.wrong + a.skipped) * MARKS.correct;
  }
  const marksObtained =
    answers.correct * MARKS.correct + answers.wrong * MARKS.wrong;
  return {
    answers,
    questionsAttempted: answers.correct + answers.wrong,
    accuracy: accuracyOf(answers),
    attemptsCompleted: attempts.length,
    setsCompleted: sets.size,
    marksObtained,
    maxMarks,
    scorePercentage: maxMarks > 0 ? (marksObtained / maxMarks) * 100 : null,
  };
};

const filterAttempts = async (params: AnalyticsParams) => {
  const refs = await resolveRefs();
  const level = levelForClassId(params.classId, refs);
  const slug = slugForSubjectId(params.subjectId, refs);
  const from = periodStart(params.period);
  const { attempts } = buildDataset();
  const filtered =
    MOCK_SCENARIO === "new"
      ? []
      : attempts.filter(
          (a) =>
            a.date >= from &&
            (!level || a.chapter.level === level) &&
            (!slug || a.chapter.slug === slug) &&
            (!params.chapterId || a.chapter.id === params.chapterId),
        );
  return { refs, level, slug, filtered };
};

// ─── Transport ──────────────────────────────────────────────────────────────

const respond = async <T>(
  build: () => Promise<T>,
  fail = MOCK_SCENARIO === "error",
): Promise<ApiResponse<T>> => {
  await new Promise((r) => setTimeout(r, 450 + Math.random() * 400));
  if (fail) {
    // Same shape apiConnector throws (axios error.response)
    throw { status: 500, data: { message: "Mock analytics failure" } };
  }
  return { data: await build(), error: null, message: "OK", success: true };
};

// ─── Endpoints ──────────────────────────────────────────────────────────────

export const getOverview = (params: AnalyticsParams) =>
  respond<AnalyticsOverview>(async () => {
    const { filtered } = await filterAttempts(params);
    const latest = filtered.reduce((m, a) => Math.max(m, a.date), 0);
    return {
      ...summarise(filtered),
      lastPracticedAt: latest ? new Date(latest).toISOString() : null,
    };
  });

export const getSubjects = (params: AnalyticsParams) =>
  respond<SubjectsAnalyticsData>(async () => {
    const { refs, filtered } = await filterAttempts(params);
    const subjects: SubjectAnalytics[] = (
      ["physics", "chemistry", "biology"] as Slug[]
    ).map((slug) => {
      const s = summarise(filtered.filter((a) => a.chapter.slug === slug));
      return {
        subject: subjectRef(slug, refs),
        answers: s.answers,
        questionsAttempted: s.questionsAttempted,
        accuracy: s.accuracy,
        attemptsCompleted: s.attemptsCompleted,
        setsCompleted: s.setsCompleted,
      };
    });
    return { subjects };
  });

export const getChapters = (params: AnalyticsParams) =>
  respond<ChaptersAnalyticsData>(async () => {
    const { refs, level, slug, filtered } = await filterAttempts(params);
    const subjectSlug = slug ?? "biology";
    const chapters: ChapterAnalytics[] = buildDataset()
      .chapters.filter(
        (c) => c.slug === subjectSlug && (!level || c.level === level),
      )
      .map((c) => {
        const own = filtered.filter((a) => a.chapter.id === c.id);
        const s = summarise(own);
        // Unique coverage: repeat attempts of a set don't add questions
        const answeredBySet = new Map<number, number>();
        own.forEach((a) =>
          answeredBySet.set(
            a.setNumber,
            Math.max(answeredBySet.get(a.setNumber) ?? 0, a.correct + a.wrong),
          ),
        );
        const unique = [...answeredBySet.values()].reduce((x, y) => x + y, 0);
        const totalQuestions = c.totalSets * c.questionsPerSet;
        return {
          chapter: { id: c.id, name: c.name, order: c.order + (c.level - 11) * 100 },
          answers: s.answers,
          questionsAttempted: s.questionsAttempted,
          accuracy: s.accuracy,
          uniqueQuestionsAnswered: unique,
          totalQuestions,
          coverage: (unique / totalQuestions) * 100,
          attemptsCompleted: s.attemptsCompleted,
          setsCompleted: s.setsCompleted,
          totalSets: c.totalSets,
        };
      });
    return { subject: subjectRef(subjectSlug, refs), chapters };
  });

const bucketStart = (ms: number, groupBy: TrendGroupBy) => {
  const d = new Date(startOfDay(ms));
  if (groupBy === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  if (groupBy === "month") d.setDate(1);
  return d.getTime();
};

const nextBucket = (ms: number, groupBy: TrendGroupBy) => {
  const d = new Date(ms);
  if (groupBy === "day") d.setDate(d.getDate() + 1);
  if (groupBy === "week") d.setDate(d.getDate() + 7);
  if (groupBy === "month") d.setMonth(d.getMonth() + 1);
  return d.getTime();
};

const buildPoints = (
  attempts: MockAttempt[],
  from: number,
  groupBy: TrendGroupBy,
): TrendPoint[] => {
  const byBucket = new Map<number, AnswerBreakdown>();
  attempts.forEach((a) => {
    const key = bucketStart(a.date, groupBy);
    const b = byBucket.get(key) ?? { correct: 0, wrong: 0, skipped: 0 };
    b.correct += a.correct;
    b.wrong += a.wrong;
    byBucket.set(key, b);
  });
  const points: TrendPoint[] = [];
  const end = bucketStart(Date.now(), groupBy);
  for (let t = bucketStart(from, groupBy); t <= end; t = nextBucket(t, groupBy)) {
    const b = byBucket.get(t) ?? { correct: 0, wrong: 0, skipped: 0 };
    points.push({
      date: new Date(t).toISOString(),
      correct: b.correct,
      wrong: b.wrong,
      accuracy: accuracyOf(b),
    });
  }
  return points;
};

export const getTrends = (params: TrendParams) =>
  respond<TrendsData>(async () => {
    const { refs, slug, filtered } = await filterAttempts(params);
    const earliest = filtered.reduce((m, a) => Math.min(m, a.date), Date.now());
    const from =
      params.period === "all" ? earliest : periodStart(params.period);

    if (slug) {
      return {
        groupBy: params.groupBy,
        series: [
          {
            key: subjectRef(slug, refs).id,
            subject: subjectRef(slug, refs),
            points: buildPoints(filtered, from, params.groupBy),
          },
        ],
      };
    }
    return {
      groupBy: params.groupBy,
      series: [
        {
          key: "overall",
          subject: null,
          points: buildPoints(filtered, from, params.groupBy),
        },
        ...(["physics", "chemistry", "biology"] as Slug[]).map((s) => ({
          key: subjectRef(s, refs).id,
          subject: subjectRef(s, refs),
          points: buildPoints(
            filtered.filter((a) => a.chapter.slug === s),
            from,
            params.groupBy,
          ),
        })),
      ],
    };
  }, MOCK_SCENARIO === "error" || MOCK_SCENARIO === "partial");
