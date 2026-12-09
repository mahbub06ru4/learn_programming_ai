import type { ActivityResult, Lang, SavedProject, TrackId } from '@/types';

/** Everything the app remembers lives in this one JSON document in the browser (no accounts, no server). */
export interface ActivityRecord {
  solved: boolean;
  reviewed: boolean;
  attempts: number;
  hints: number;
  at: number;
}
export interface LessonRecord {
  completed: boolean;
  stars: number;
  quizBest: number; // 0..1
  quizAttempts: number;
  projectDone: boolean;
  opened: number;
  lastAt: number;
  practiceMs: number;
  completedAt?: number;
}
export interface AssessmentAttempt {
  id: string; // assessment id
  at: number;
  score: number; // correct
  total: number;
  /** per-skill [correct, total] */
  bySkill: Record<string, [number, number]>;
  wrong: string[]; // question ids
}
export interface Prefs {
  lang: Lang;
  speech: boolean;
  speechRate: number;
  openAll: boolean;
  motion: 'system' | 'reduce' | 'full';
  bigText: boolean;
}
export interface Progress {
  v: 1;
  createdAt: number;
  trackId: TrackId | null;
  prefs: Prefs;
  xp: number;
  streak: { count: number; best: number; last: string };
  activities: Record<string, ActivityRecord>;
  lessons: Record<string, LessonRecord>;
  assessments: AssessmentAttempt[];
  mistakes: Record<string, number>; // skill -> wrong answers
  projects: Record<string, { done: boolean; at: number }>;
  saved: SavedProject[];
  badges: Record<string, number>;
  daily: Record<string, boolean>;
  weekly: Record<string, boolean>;
  practice: { tier: 0 | 1 | 2; recent: boolean[] };
  practiceMs: number;
}

export const STORAGE_KEY = 'skilldev.progress.v1';

export const defaultProgress = (): Progress => ({
  v: 1,
  createdAt: Date.now(),
  trackId: null,
  prefs: { lang: 'bn', speech: false, speechRate: 0.9, openAll: false, motion: 'system', bigText: false },
  xp: 0,
  streak: { count: 0, best: 0, last: '' },
  activities: {},
  lessons: {},
  assessments: [],
  mistakes: {},
  projects: {},
  saved: [],
  badges: {},
  daily: {},
  weekly: {},
  practice: { tier: 0, recent: [] },
  practiceMs: 0,
});

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function weekKey(d = new Date()): string {
  // ISO week number
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t.getTime() - y0.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
}

const dayDiff = (a: string, b: string) =>
  Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);

/** Returns a new streak after practising "today". Never punishes a missed day harshly: it simply restarts at 1. */
export function bumpStreak(s: Progress['streak'], today = dayKey()): Progress['streak'] {
  if (s.last === today) return s;
  const count = s.last && dayDiff(s.last, today) === 1 ? s.count + 1 : 1;
  return { count, best: Math.max(s.best, count), last: today };
}

/* ------------------------------------------------------------------ */
/* XP & levels — rewards understanding, persistence and creativity, never speed */
/* ------------------------------------------------------------------ */
export function activityXp(r: ActivityResult, firstTime: boolean): number {
  if (!firstTime) return r.solved ? 2 : 0; // revisiting still gives a tiny reward
  if (r.solved) {
    let xp = 10;
    if (r.hints === 0 && r.attempts <= 1) xp += 5; // understood it straight away
    if (r.attempts >= 3) xp += 5; // persistence: kept trying
    return xp;
  }
  return r.reviewed ? 3 : 0;
}
export const LESSON_XP = 30;
export const quizXp = (pct: number) => (pct >= 1 ? 25 : pct >= 0.6 ? 15 : 5);
export const PROJECT_XP = 40;

export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  let level = 1;
  let rest = xp;
  let need = 60;
  while (rest >= need) {
    rest -= need;
    level++;
    need = 60 + (level - 1) * 25;
  }
  return { level, into: rest, need };
}

/* ------------------------------------------------------------------ */
/* Load / save / import / export                                       */
/* ------------------------------------------------------------------ */
function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

/** Merges unknown data into a valid Progress document. Safe against missing or malformed fields. */
export function sanitize(raw: unknown): Progress {
  const d = defaultProgress();
  if (!isObj(raw)) return d;
  const out: Progress = { ...d };
  if (typeof raw.createdAt === 'number') out.createdAt = raw.createdAt;
  const tracks = ['little-thinkers', 'junior-explorers', 'young-creators', 'future-innovators'];
  if (typeof raw.trackId === 'string' && tracks.includes(raw.trackId)) out.trackId = raw.trackId as TrackId;
  if (isObj(raw.prefs)) {
    const p = raw.prefs;
    out.prefs = {
      lang: p.lang === 'en' ? 'en' : 'bn',
      speech: p.speech === true,
      speechRate: typeof p.speechRate === 'number' ? Math.min(1.5, Math.max(0.5, p.speechRate)) : d.prefs.speechRate,
      openAll: p.openAll === true,
      motion: p.motion === 'reduce' || p.motion === 'full' ? p.motion : 'system',
      bigText: p.bigText === true,
    };
  }
  if (typeof raw.xp === 'number' && raw.xp >= 0) out.xp = Math.floor(raw.xp);
  if (isObj(raw.streak)) {
    const s = raw.streak;
    out.streak = {
      count: typeof s.count === 'number' ? s.count : 0,
      best: typeof s.best === 'number' ? s.best : 0,
      last: typeof s.last === 'string' ? s.last : '',
    };
  }
  const recs = <T,>(v: unknown): Record<string, T> => (isObj(v) ? (v as Record<string, T>) : {});
  out.activities = recs<ActivityRecord>(raw.activities);
  out.lessons = recs<LessonRecord>(raw.lessons);
  out.mistakes = recs<number>(raw.mistakes);
  out.projects = recs<{ done: boolean; at: number }>(raw.projects);
  out.badges = recs<number>(raw.badges);
  out.daily = recs<boolean>(raw.daily);
  out.weekly = recs<boolean>(raw.weekly);
  if (Array.isArray(raw.assessments)) out.assessments = (raw.assessments as AssessmentAttempt[]).filter((a) => isObj(a) && typeof a.id === 'string');
  if (Array.isArray(raw.saved)) out.saved = (raw.saved as SavedProject[]).filter((s) => isObj(s) && typeof s.id === 'string' && isObj(s.data));
  if (isObj(raw.practice)) {
    const p = raw.practice;
    out.practice = {
      tier: p.tier === 1 || p.tier === 2 ? p.tier : 0,
      recent: Array.isArray(p.recent) ? (p.recent as unknown[]).filter((x): x is boolean => typeof x === 'boolean').slice(-10) : [],
    };
  }
  if (typeof raw.practiceMs === 'number') out.practiceMs = raw.practiceMs;
  return out;
}

export function parseImport(text: string): { ok: true; data: Progress } | { ok: false; error: string } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: 'not-json' };
  }
  if (!isObj(json) || json.v !== 1 || !('activities' in json) || !('lessons' in json)) return { ok: false, error: 'not-skilldev' };
  return { ok: true, data: sanitize(json) };
}

export function loadProgress(storage: Pick<Storage, 'getItem'> | null): Progress {
  try {
    const t = storage?.getItem(STORAGE_KEY);
    if (!t) return defaultProgress();
    return sanitize(JSON.parse(t));
  } catch {
    return defaultProgress();
  }
}
