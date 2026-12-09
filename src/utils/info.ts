import type { Lesson, TrackId } from '@/types';
import { LESSONS, MODULES, TRACKS, lessonsOfModule, lessonsOfTrack } from '@/curriculum';
import type { Progress } from '@/engines/progress/state';

export type LessonState = 'done' | 'started' | 'new';

export function lessonState(p: Progress, l: Lesson): LessonState {
  const r = p.lessons[l.id];
  if (r?.completed) return 'done';
  const touched = r && (r.opened > 0 || r.quizAttempts > 0) ? true : l.activities.some((a) => p.activities[a.id]);
  return touched ? 'started' : 'new';
}

export function trackStats(p: Progress, id: TrackId) {
  const ls = lessonsOfTrack(id);
  const done = ls.filter((l) => p.lessons[l.id]?.completed).length;
  const stars = ls.reduce((s, l) => s + (p.lessons[l.id]?.stars ?? 0), 0);
  return { total: ls.length, done, ratio: ls.length ? done / ls.length : 0, stars, maxStars: ls.length * 3 };
}

export function moduleStats(p: Progress, moduleId: string) {
  const ls = lessonsOfModule(moduleId);
  const done = ls.filter((l) => p.lessons[l.id]?.completed).length;
  return { total: ls.length, done, complete: ls.length > 0 && done === ls.length };
}

/** The next lesson in recommended order for a track (first not completed). */
export function nextLesson(p: Progress, id: TrackId): Lesson | undefined {
  return lessonsOfTrack(id).find((l) => !p.lessons[l.id]?.completed);
}

/** Most recently touched lesson, for "continue where you stopped". */
export function lastLesson(p: Progress): Lesson | undefined {
  const entries = Object.entries(p.lessons).filter(([, r]) => r.opened > 0).sort((a, b) => b[1].lastAt - a[1].lastAt);
  const id = entries.find(([k, r]) => !r.completed && LESSONS.some((l) => l.id === k))?.[0];
  return id ? LESSONS.find((l) => l.id === id) : undefined;
}

export const trackOf = (id: TrackId) => TRACKS.find((t) => t.id === id)!;
export const moduleLessons = (moduleId: string) => lessonsOfModule(moduleId);
export const modulesOf = (id: TrackId) => MODULES.filter((m) => m.trackId === id);

export const fmtMinutes = (ms: number) => {
  const m = Math.round(ms / 60000);
  return m < 1 ? '<1' : String(m);
};
