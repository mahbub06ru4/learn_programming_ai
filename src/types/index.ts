/** Core types for SkillDev Academy. Curriculum content is pure data that conforms to these types. */

export type Lang = 'bn' | 'en';
/** A bilingual string. Technical terms stay in English inside the Bangla text. */
export interface L {
  bn: string;
  en: string;
}
export type Difficulty = 'easy' | 'medium' | 'advanced';
export type TrackId = 'little-thinkers' | 'junior-explorers' | 'young-creators' | 'future-innovators';

/* ------------------------------------------------------------------ */
/* Curriculum structure                                                */
/* ------------------------------------------------------------------ */
export interface Track {
  id: TrackId;
  name: L;
  tagline: L;
  /** Recommended, never enforced. */
  ageRange: string;
  ageMin: number;
  ageMax: number;
  grades: L;
  emoji: string;
  /** tailwind colour family used for accents: indigo | blue | orange | purple | green */
  color: 'indigo' | 'blue' | 'orange' | 'purple' | 'green';
  summary: L;
  objectives: L[];
  outcome: L;
  moduleIds: string[];
  /** Plain-reading note for younger tracks. */
  style: L;
}

export interface Module {
  id: string;
  trackId: TrackId;
  title: L;
  /** Planned topics (technical vocabulary kept in English). Lessons cover a subset today. */
  topics: string[];
  outcomes: L[];
  difficulty: Difficulty;
  /** Honest note when the module has no lessons yet (e.g. only projects). */
  comingSoon?: boolean;
}

export type SkillId = string;
export interface Skill {
  id: SkillId;
  label: L;
  /** Badge / grouping tag */
  tag: string;
}

export interface DemoFrame {
  visual: string; // emoji / short symbolic picture
  caption: L;
}

export interface Lesson {
  id: string;
  trackId: TrackId;
  moduleId: string;
  title: L;
  ageRange: string;
  difficulty: Difficulty;
  objectives: L[];
  /** 3. Why this topic matters */
  why: L;
  /** 4. Short explanation in Bangla (L.en is the same idea in English) */
  explain: L;
  /** 5. Simple English technical definition */
  definition: string;
  /** 6. Real-life example */
  realLife: L;
  /** 7. Visual demonstration (step through frames) */
  demo: DemoFrame[];
  /** 8–10. Interactive experiment, guided practice, independent challenge — see Activity.role */
  activities: Activity[];
  /** 11. Mini project */
  project: LessonProject;
  /** 12. Knowledge check */
  quiz: Question[];
  /** 13. Summary bullets */
  summary: L[];
  skills: SkillId[];
  estimatedMinutes: number;
  prerequisites: string[];
  /** badge/grouping tags e.g. loops, debugging, python, web, ai, cyber */
  tags: string[];
  /** audio manifest keys are derived from the lesson id: `${id}.explain` etc. */
}

export interface LessonProject {
  id: string;
  title: L;
  /** What to build */
  brief: L;
  steps: L[];
  /** 'in-app' means the project is verified by an activity inside the lesson (project.activityId) */
  kind: 'in-app' | 'self-check';
  activityId?: string;
  /** Optional official external platform to use for off-platform projects (never embedded). */
  link?: { label: string; url: string };
}

/* ------------------------------------------------------------------ */
/* Questions & assessments                                             */
/* ------------------------------------------------------------------ */
export interface Question {
  id: string;
  prompt: L;
  options: L[];
  /** index of the correct option */
  answer: number;
  explain: L;
  skill: SkillId;
  difficulty: Difficulty;
  /** Optional code snippet shown in a monospace block */
  code?: string;
}

export type AssessmentType = 'diagnostic' | 'module-test' | 'final' | 'placement' | 'debugging' | 'practical';

export interface AssessmentDef {
  id: string;
  type: AssessmentType;
  trackId?: TrackId;
  moduleId?: string;
  title: L;
  description: L;
  questionCount: number;
  /** If set, only questions with these skills are used */
  skills?: SkillId[];
  /** Practical coding challenge activities (ids from the activity bank) */
  activityIds?: string[];
  passMark: number; // 0..1
}

/* ------------------------------------------------------------------ */
/* Activities                                                          */
/* ------------------------------------------------------------------ */
export type ActivityRole = 'explore' | 'guided' | 'independent';

export interface ActivityBase {
  id: string;
  role: ActivityRole;
  difficulty: Difficulty;
  title: L;
  prompt: L;
  /** progressive hints: shown one by one after wrong attempts or on request */
  hints: L[];
  /** shown after a correct solution */
  explain?: L;
}

export interface SequenceActivity extends ActivityBase {
  kind: 'sequence';
  /** items in the CORRECT order */
  items: L[];
  /** Optional per-item note shown when the item is in the wrong place */
  wrongNotes?: L[];
}
export interface ChoiceActivity extends ActivityBase {
  kind: 'choice';
  scenario?: L;
  options: L[];
  /** indexes of correct options (usually one) */
  answers: number[];
  /** Why each option is wrong/right, shown after choosing it */
  why?: L[];
  variant?: 'standard' | 'true-false' | 'cyber';
}
export interface MatchActivity extends ActivityBase {
  kind: 'match';
  pairs: [L, L][];
}
export interface SortActivity extends ActivityBase {
  kind: 'sort';
  buckets: L[];
  items: { label: L; bucket: number }[];
}

export type BlockType = 'fwd' | 'back' | 'left' | 'right' | 'say' | 'repeat' | 'until' | 'if' | 'score' | 'sound' | 'bg';
export interface Block {
  t: BlockType;
  n?: number;
  text?: string;
  /** if-condition */
  cond?: 'clear' | 'wall' | 'star';
  children?: Block[];
}
export interface MazeActivity extends ActivityBase {
  kind: 'maze';
  /** '#' wall, '.' floor, 'S' start, 'G' goal, '*' star */
  grid: string[];
  startDir: 'N' | 'E' | 'S' | 'W';
  allowed: BlockType[];
  /** counts every block incl. nested ones */
  maxBlocks?: number;
  /** the program must contain this block type (e.g. a repeat) */
  mustUse?: BlockType;
  /** require collecting all stars */
  collectAll?: boolean;
  /** Presentation style */
  theme?: 'robot' | 'scratch';
  character?: string;
  /** A known-good program (shown after enough attempts; verified by unit tests) */
  solution: Block[];
  /** Pre-filled program the student has to fix/complete */
  starter?: Block[];
}
export interface BugActivity extends ActivityBase {
  kind: 'bug';
  lang: 'python' | 'blocks' | 'text' | 'html' | 'css' | 'js' | 'sql';
  lines: string[];
  bugLine: number;
  /** why that line is wrong */
  bugWhy: L;
  fixes: string[];
  correctFix: number;
}
export interface PredictActivity extends ActivityBase {
  kind: 'predict';
  code: string;
  codeLang: 'python' | 'text' | 'js';
  /** accepted outputs (compared after trimming, case-sensitive) */
  answers: string[];
  options?: string[];
  /** Python code is also genuinely run so the student can compare */
  canRun?: boolean;
}
export interface PythonTest {
  inputs?: string[];
  expected: string;
  label?: L;
}
export interface PythonActivity extends ActivityBase {
  kind: 'python';
  starter: string;
  solution: string;
  tests: PythonTest[];
  /** shown as "Expected output" */
  expectedPreview?: string;
  /** require code to contain these snippets (e.g. 'for ', 'def ') — keeps tasks on-topic */
  mustContain?: string[];
  mode: 'fill' | 'write';
}
export interface WebCheck {
  label: L;
  type: 'html-has' | 'css-has' | 'js-has' | 'text-in-tag' | 'css-prop';
  /** regex source (case-insensitive) or tag name */
  pattern: string;
  /** for text-in-tag */
  tag?: string;
  /** for css-prop: property name; pattern is the value regex */
  prop?: string;
}
export interface WebActivity extends ActivityBase {
  kind: 'web';
  html: string;
  css: string;
  js: string;
  /** which editors to show */
  editors: ('html' | 'css' | 'js')[];
  checks: WebCheck[];
  solution: { html: string; css: string; js: string };
}
export interface SqlActivity extends ActivityBase {
  kind: 'sql';
  dataset: 'school' | 'shop';
  starter: string;
  solution: string;
  /** For INSERT/UPDATE/DELETE tasks: a SELECT that is run after the student's SQL on both and compared */
  verify?: string;
  ordered?: boolean;
}
export interface ClassifyActivity extends ActivityBase {
  kind: 'classify';
  set: 'fruit-animal' | 'big-small';
}
export interface RuleActivity extends ActivityBase {
  kind: 'rules';
  sim: 'plant' | 'traffic' | 'obstacle';
}
export interface BinaryActivity extends ActivityBase {
  kind: 'binary';
  targets: number[];
  bits: number;
}
export interface DemoActivity extends ActivityBase {
  kind: 'trace';
  /** Step through a program line by line, answering a small question at each pause */
  code: string[];
  /** state after each line: variables snapshot */
  states: Record<string, string | number>[];
  question: L;
  options: L[];
  answer: number;
}

export type Activity =
  | SequenceActivity
  | ChoiceActivity
  | MatchActivity
  | SortActivity
  | MazeActivity
  | BugActivity
  | PredictActivity
  | PythonActivity
  | WebActivity
  | SqlActivity
  | ClassifyActivity
  | RuleActivity
  | BinaryActivity
  | DemoActivity;

export type ActivityKind = Activity['kind'];

export interface ActivityResult {
  solved: boolean;
  /** viewed the solution — counts as reviewed, not as mastery evidence */
  reviewed: boolean;
  attempts: number;
  hints: number;
}

/* ------------------------------------------------------------------ */
/* Projects, badges                                                    */
/* ------------------------------------------------------------------ */
export interface Project {
  id: string;
  trackId: TrackId;
  title: L;
  brief: L;
  env: 'web' | 'python' | 'blocks' | 'sql' | 'sim';
  steps: L[];
  /** starter code loaded into the playground */
  starter: { html?: string; css?: string; js?: string; python?: string; sql?: string; blocks?: Block[]; grid?: string[] };
  /** completion checks (web/python) or self-confirmed items */
  checks?: WebCheck[];
  pythonMustContain?: string[];
  skills: SkillId[];
  tags: string[];
}

export interface BadgeDef {
  id: string;
  name: L;
  description: L;
  emoji: string;
}

export interface SavedProject {
  id: string;
  title: string;
  env: 'web' | 'python' | 'blocks' | 'sql';
  trackId?: TrackId;
  projectId?: string;
  data: { html?: string; css?: string; js?: string; python?: string; sql?: string; blocks?: Block[]; grid?: string[] };
  updatedAt: number;
}
