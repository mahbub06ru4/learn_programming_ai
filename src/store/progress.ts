import { useSyncExternalStore } from 'react';
import { LESSONS, PROJECTS, kindOf, lessonById } from '@/curriculum';
import { earnedBadges } from '@/engines/progress/mastery';
import {
  LESSON_XP,
  PROJECT_XP,
  STORAGE_KEY,
  activityXp,
  bumpStreak,
  dayKey,
  defaultProgress,
  loadProgress,
  parseImport,
  quizXp,
  weekKey,
  type AssessmentAttempt,
  type Prefs,
  type Progress,
} from '@/engines/progress/state';
import type { ActivityResult, SavedProject, TrackId } from '@/types';

/* Small external store: no dependencies, works with useSyncExternalStore. */
let state: Progress = loadProgress(safeStorage());
let storageOk = true;
const listeners = new Set<() => void>();

function safeStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export interface ToastEvent {
  id: number;
  kind: 'xp' | 'badge' | 'level' | 'info';
  text: { bn: string; en: string };
  emoji?: string;
}
let events: ToastEvent[] = [];
let eventId = 1;
const evListeners = new Set<() => void>();
const pushEvent = (e: Omit<ToastEvent, 'id'>) => {
  events = [...events, { ...e, id: eventId++ }].slice(-4);
  evListeners.forEach((l) => l());
};
export const dismissEvent = (id: number) => {
  events = events.filter((e) => e.id !== id);
  evListeners.forEach((l) => l());
};
export const useEvents = () => useSyncExternalStore((l) => (evListeners.add(l), () => evListeners.delete(l)), () => events);

let saveTimer: ReturnType<typeof setTimeout> | undefined;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 150);
}
export function flush() {
  try {
    safeStorage()?.setItem(STORAGE_KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false; // private mode / quota: the app keeps working in memory
  }
}
if (typeof window !== 'undefined') window.addEventListener('pagehide', flush);
export const isStorageOk = () => storageOk;

function set(next: Progress) {
  state = next;
  listeners.forEach((l) => l());
  persist();
}
const update = (fn: (p: Progress) => Progress) => set(fn(state));

export const getProgress = () => state;
export function useProgress<T>(sel: (p: Progress) => T): T {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => sel(state)
  );
}
export const useAll = () => useProgress((p) => p);

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */
function award(p: Progress, xp: number, why?: { bn: string; en: string }): Progress {
  if (xp <= 0) return p;
  const before = Math.floor(levelOf(p.xp));
  const next = { ...p, xp: p.xp + xp };
  if (why) pushEvent({ kind: 'xp', text: { bn: `+${xp} XP — ${why.bn}`, en: `+${xp} XP — ${why.en}` }, emoji: '✨' });
  if (Math.floor(levelOf(next.xp)) > before) pushEvent({ kind: 'level', text: { bn: 'নতুন Level!', en: 'New level!' }, emoji: '🎉' });
  return next;
}
const levelOf = (xp: number) => {
  let l = 1, r = xp, need = 60;
  while (r >= need) { r -= need; l++; need = 60 + (l - 1) * 25; }
  return l;
};

function checkBadges(p: Progress): Progress {
  const earned = earnedBadges(p, { lessons: LESSONS, kindOf, projects: PROJECTS });
  const fresh = earned.filter((id) => !p.badges[id]);
  if (!fresh.length) return p;
  const badges = { ...p.badges };
  for (const id of fresh) badges[id] = Date.now();
  fresh.forEach((id) => pushEvent({ kind: 'badge', text: { bn: `নতুন badge: ${id}`, en: `New badge: ${id}` }, emoji: '🏅' }));
  return { ...p, badges };
}

const touch = (p: Progress): Progress => ({ ...p, streak: bumpStreak(p.streak) });

/* ------------------------------------------------------------------ */
/* actions                                                             */
/* ------------------------------------------------------------------ */
export const actions = {
  setLang: (lang: 'bn' | 'en') => update((p) => ({ ...p, prefs: { ...p.prefs, lang } })),
  setPrefs: (patch: Partial<Prefs>) => update((p) => ({ ...p, prefs: { ...p.prefs, ...patch } })),
  setTrack: (trackId: TrackId | null) => update((p) => ({ ...p, trackId })),

  openLesson(lessonId: string) {
    update((p) => {
      const r = p.lessons[lessonId];
      return { ...p, lessons: { ...p.lessons, [lessonId]: { ...blankLesson(), ...r, opened: (r?.opened ?? 0) + 1, lastAt: Date.now() } } };
    });
  },

  addPracticeTime(lessonId: string | null, ms: number) {
    if (ms < 1000 || ms > 30 * 60_000) return;
    update((p) => {
      const lessons = lessonId ? { ...p.lessons, [lessonId]: { ...blankLesson(), ...p.lessons[lessonId], practiceMs: (p.lessons[lessonId]?.practiceMs ?? 0) + ms } } : p.lessons;
      return { ...p, lessons, practiceMs: p.practiceMs + ms };
    });
  },

  recordActivity(activityId: string, r: ActivityResult, opts: { practice?: boolean } = {}) {
    update((p) => {
      const prev = p.activities[activityId];
      const firstSolve = r.solved && !prev?.solved;
      const first = !prev?.solved && !prev?.reviewed;
      const rec = {
        solved: prev?.solved || r.solved,
        reviewed: prev?.reviewed || r.reviewed,
        attempts: (prev?.attempts ?? 0) + r.attempts,
        hints: (prev?.hints ?? 0) + r.hints,
        at: Date.now(),
      };
      let next: Progress = { ...p, activities: { ...p.activities, [activityId]: rec } };
      if (r.solved || r.reviewed) next = touch(next);
      next = award(next, activityXp(r, first || firstSolve), r.solved ? { bn: 'দারুণ সমাধান!', en: 'Nice solving!' } : undefined);
      if (opts.practice) {
        const recent = [...next.practice.recent, r.solved && r.hints === 0].slice(-5);
        let tier = next.practice.tier;
        if (recent.length >= 3 && recent.slice(-3).every(Boolean) && tier < 2) tier = (tier + 1) as 0 | 1 | 2;
        const misses = recent.slice(-3).filter((x) => !x).length;
        if (recent.length >= 3 && misses === 3 && tier > 0) tier = (tier - 1) as 0 | 1 | 2;
        next = { ...next, practice: { tier, recent: tier !== next.practice.tier ? [] : recent } };
      }
      return checkBadges(next);
    });
  },

  finishQuiz(lessonId: string, correct: number, total: number, wrongSkills: string[]) {
    update((p) => {
      const pct = total ? correct / total : 0;
      const r = { ...blankLesson(), ...p.lessons[lessonId] };
      const mistakes = { ...p.mistakes };
      wrongSkills.forEach((s) => (mistakes[s] = (mistakes[s] ?? 0) + 1));
      let next: Progress = {
        ...p,
        mistakes,
        lessons: { ...p.lessons, [lessonId]: { ...r, quizBest: Math.max(r.quizBest, pct), quizAttempts: r.quizAttempts + 1, lastAt: Date.now() } },
      };
      next = award(touch(next), r.quizAttempts === 0 ? quizXp(pct) : 2, { bn: 'Knowledge check', en: 'Knowledge check' });
      return checkBadges(next);
    });
  },

  /** A lesson is complete when every activity is solved/reviewed and the knowledge check was taken. */
  tryCompleteLesson(lessonId: string): boolean {
    const l = lessonById(lessonId);
    if (!l) return false;
    const p = state;
    const rec = p.lessons[lessonId];
    const acts = l.activities.map((a) => p.activities[a.id]);
    const allDone = acts.every((a) => a && (a.solved || a.reviewed));
    if (!allDone || !rec || rec.quizAttempts < 1) return false;
    const perfect = acts.every((a) => a?.solved);
    const stars = 1 + (rec.quizBest >= 0.8 ? 1 : 0) + (perfect ? 1 : 0);
    if (rec.completed) {
      if (stars > rec.stars) update((s) => ({ ...s, lessons: { ...s.lessons, [lessonId]: { ...rec, stars } } }));
      return true;
    }
    update((s) => {
      let next: Progress = { ...s, lessons: { ...s.lessons, [lessonId]: { ...rec, completed: true, stars, completedAt: Date.now() } } };
      next = award(next, LESSON_XP, { bn: 'পাঠ সম্পূর্ণ!', en: 'Lesson complete!' });
      return checkBadges(next);
    });
    return true;
  },

  confirmLessonProject(lessonId: string) {
    update((p) => {
      const r = { ...blankLesson(), ...p.lessons[lessonId] };
      if (r.projectDone) return p;
      let next: Progress = { ...p, lessons: { ...p.lessons, [lessonId]: { ...r, projectDone: true } } };
      next = award(touch(next), PROJECT_XP, { bn: 'Project সম্পন্ন!', en: 'Project done!' });
      return checkBadges(next);
    });
  },

  completeProject(projectId: string) {
    update((p) => {
      if (p.projects[projectId]?.done) return p;
      let next: Progress = { ...p, projects: { ...p.projects, [projectId]: { done: true, at: Date.now() } } };
      next = award(touch(next), PROJECT_XP, { bn: 'Project সম্পন্ন!', en: 'Project done!' });
      return checkBadges(next);
    });
  },

  saveProject(sp: SavedProject) {
    update((p) => {
      const others = p.saved.filter((s) => s.id !== sp.id);
      return { ...p, saved: [{ ...sp, updatedAt: Date.now() }, ...others].slice(0, 60) };
    });
  },
  deleteSaved: (id: string) => update((p) => ({ ...p, saved: p.saved.filter((s) => s.id !== id) })),
  clearProjects: () => update((p) => ({ ...p, saved: [], projects: {}, lessons: Object.fromEntries(Object.entries(p.lessons).map(([k, v]) => [k, { ...v, projectDone: false }])) })),

  recordAssessment(a: AssessmentAttempt, weakSkills: string[]) {
    update((p) => {
      const mistakes = { ...p.mistakes };
      weakSkills.forEach((s) => (mistakes[s] = (mistakes[s] ?? 0) + 1));
      let next: Progress = { ...p, mistakes, assessments: [...p.assessments, a].slice(-80) };
      next = award(touch(next), Math.round((a.score / Math.max(1, a.total)) * 30), { bn: 'Assessment', en: 'Assessment' });
      return checkBadges(next);
    });
  },

  markDaily(key = dayKey()) {
    update((p) => (p.daily[key] ? p : award({ ...p, daily: { ...p.daily, [key]: true } }, 15, { bn: 'আজকের challenge!', en: "Today's challenge!" })));
  },
  markWeekly(key = weekKey()) {
    update((p) => (p.weekly[key] ? p : award({ ...p, weekly: { ...p.weekly, [key]: true } }, 40, { bn: 'সাপ্তাহিক challenge!', en: 'Weekly challenge!' })));
  },

  exportJson: () => JSON.stringify({ ...state, exportedAt: new Date().toISOString(), app: 'SkillDev Academy' }, null, 2),
  importJson(text: string): { ok: boolean; error?: string } {
    const r = parseImport(text);
    if (!r.ok) return { ok: false, error: r.error };
    set(r.data);
    flush();
    return { ok: true };
  },
  resetAll() {
    const lang = state.prefs.lang;
    set({ ...defaultProgress(), prefs: { ...defaultProgress().prefs, lang } });
    flush();
  },
};

const blankLesson = () => ({ completed: false, stars: 0, quizBest: 0, quizAttempts: 0, projectDone: false, opened: 0, lastAt: 0, practiceMs: 0 });

/** Test helper */
export const __resetForTests = () => { state = defaultProgress(); listeners.forEach((l) => l()); };
