export type SubjectKey = "biology" | "chemistry" | "physics" | "maths";

export interface SubjectCounts {
  audioLectures: number;
  keywordRevisions: number;
  quizzes: number;
}

/** Local-only visuals for a subject (not returned by the API) */
export type SubjectMeta = {
  tagline: string;
  /** Subtitle under "Start learning" on the subject screen; "{subject}" is replaced with the title */
  learnText: string;
  color: string; // card background
  icon: "Dna" | "FlaskConical" | "Atom" | "Sigma" | "BookOpen";
};

/** API subject merged with its local visuals — what the UI renders */
export type Subject = SubjectMeta & {
  id: string;
  slug: string;
  title: string;
  counts: SubjectCounts;
};

export interface ApiSubject {
  id: string;
  name: string;
  /** Language-independent id; optional until the API sends it */
  key?: SubjectKey;
  /** May be in the app's language, e.g. "गणित" */
  slug: string;
  counts: SubjectCounts;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectsData {
  subjects: ApiSubject[];
}
