import type { Activity, ActivityKind, AssessmentDef, Lesson, Question, TrackId } from '@/types';
import { L } from './templates';
import { FUTURE_INNOVATORS } from './lessons/future-innovators';
import { JUNIOR_EXPLORERS } from './lessons/junior-explorers';
import { LITTLE_THINKERS } from './lessons/little-thinkers';
import { YOUNG_CREATORS } from './lessons/young-creators';
import { FI_QUESTIONS, JE_QUESTIONS, LT_QUESTIONS, YC_QUESTIONS } from './assessments/question-bank';
import { MODULES, TRACKS } from './tracks';
import { SKILLS, skillById } from './skills';
import { PROJECTS } from './projects';
import { TEMPLATE_COUNT } from './templates';

export { MODULES, TRACKS, SKILLS, skillById, PROJECTS, TEMPLATE_COUNT };

/** All lessons, with a soft "recommended before" link to the previous lesson in the same track. */
export const LESSONS: Lesson[] = [...LITTLE_THINKERS, ...JUNIOR_EXPLORERS, ...YOUNG_CREATORS, ...FUTURE_INNOVATORS].map((l, i, all) => {
  const prev = all.slice(0, i).reverse().find((x) => x.trackId === l.trackId);
  return { ...l, prerequisites: prev ? [prev.id] : [] };
});

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonsOfTrack = (t: TrackId) => LESSONS.filter((l) => l.trackId === t);
export const lessonsOfModule = (moduleId: string) => LESSONS.filter((l) => l.moduleId === moduleId);
export const moduleById = (id: string) => MODULES.find((m) => m.id === id);
export const trackById = (id: TrackId) => TRACKS.find((t) => t.id === id)!;
export const projectById = (id: string) => PROJECTS.find((p) => p.id === id);

/* ------------------------------ activities ------------------------------ */
export const ACTIVITIES: Activity[] = LESSONS.flatMap((l) => l.activities);
const ACT = new Map<string, Activity>(ACTIVITIES.map((a) => [a.id, a]));
const ACT_LESSON = new Map<string, string>(LESSONS.flatMap((l) => l.activities.map((a) => [a.id, l.id] as [string, string])));
export const activityById = (id: string) => ACT.get(id);
export const lessonOfActivity = (id: string) => ACT_LESSON.get(id);
export const kindOf = (id: string): ActivityKind | undefined => ACT.get(id)?.kind;

/* ------------------------------ questions ------------------------------ */
const EXTRA: [TrackId, Question[]][] = [
  ['little-thinkers', LT_QUESTIONS],
  ['junior-explorers', JE_QUESTIONS],
  ['young-creators', YC_QUESTIONS],
  ['future-innovators', FI_QUESTIONS],
];
const QTRACK = new Map<string, TrackId>();
LESSONS.forEach((l) => l.quiz.forEach((x) => QTRACK.set(x.id, l.trackId)));
EXTRA.forEach(([t, qs]) => qs.forEach((x) => QTRACK.set(x.id, t)));

export const QUESTION_BANK: Question[] = [...LESSONS.flatMap((l) => l.quiz), ...EXTRA.flatMap(([, qs]) => qs)];
export const questionTrack = (id: string) => QTRACK.get(id);
export const questionsForTrack = (t: TrackId) => QUESTION_BANK.filter((x) => QTRACK.get(x.id) === t);

/* ------------------------------ assessments ------------------------------ */
const skillsOf = (ls: Lesson[]) => [...new Set(ls.flatMap((l) => l.skills))];

export const ASSESSMENTS: AssessmentDef[] = [
  {
    id: 'placement', type: 'placement',
    title: L('Placement quiz — কোথা থেকে শুরু করব?', 'Placement quiz — where should I start?'),
    description: L('সব স্তরের কয়েকটি প্রশ্ন। ফলাফল শুধু একটি পরামর্শ — তুমি যেকোনো track বেছে নিতে পারো।', 'A few questions from every level. The result is only a suggestion — you can pick any track.'),
    questionCount: 12, passMark: 0,
  },
  ...TRACKS.flatMap((t): AssessmentDef[] => {
    const ls = lessonsOfTrack(t.id);
    return [
      { id: `diag-${t.id}`, type: 'diagnostic', trackId: t.id, title: L(`${t.name.bn} — শুরুর ডায়াগনস্টিক`, `${t.name.en} — starting diagnostic`), description: L('শেখার আগে কী জানো দেখি — ফল শুধু তোমাকে সাহায্য করার জন্য।', 'See what you already know — the result is only to help you.'), questionCount: 8, skills: skillsOf(ls), passMark: 0 },
      { id: `final-${t.id}`, type: 'final', trackId: t.id, title: L(`${t.name.bn} — চূড়ান্ত পরীক্ষা`, `${t.name.en} — final assessment`), description: L('এই track-এর সব বিষয় থেকে প্রশ্ন।', 'Questions from everything in this track.'), questionCount: 15, skills: skillsOf(ls), passMark: 0.7 },
    ];
  }),
  ...MODULES.filter((m) => !m.comingSoon && lessonsOfModule(m.id).length > 0).map((m): AssessmentDef => ({
    id: `mod-${m.id}`, type: 'module-test', trackId: m.trackId, moduleId: m.id,
    title: L(`${m.title.bn} — module test`, `${m.title.en} — module test`),
    description: L('এই module-এর পাঠগুলো থেকে প্রশ্ন।', 'Questions from the lessons of this module.'),
    questionCount: 6, skills: skillsOf(lessonsOfModule(m.id)), passMark: 0.6,
  })),
  ...TRACKS.map((t): AssessmentDef => {
    const acts = lessonsOfTrack(t.id).flatMap((l) => l.activities).filter((a) => a.kind === 'bug').map((a) => a.id);
    return { id: `debug-${t.id}`, type: 'debugging', trackId: t.id, title: L(`${t.name.bn} — Debugging চ্যালেঞ্জ`, `${t.name.en} — debugging challenge`), description: L('bug খুঁজে বের করো।', 'Find the bugs.'), questionCount: 0, activityIds: acts, passMark: 0.6 };
  }).filter((d) => (d.activityIds?.length ?? 0) > 0),
];

export const assessmentById = (id: string) => ASSESSMENTS.find((a) => a.id === id);

/** Questions an assessment may draw from. */
export function poolFor(a: AssessmentDef): Question[] {
  let pool = a.trackId ? questionsForTrack(a.trackId) : QUESTION_BANK;
  if (a.type === 'placement') {
    // one balanced pool from every track
    pool = TRACKS.flatMap((t) => questionsForTrack(t.id).filter((_, i) => i % 3 === 0));
  }
  if (a.skills?.length) pool = pool.filter((x) => a.skills!.includes(x.skill));
  return pool;
}

/* ------------------------------ daily / weekly challenges ------------------------------ */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const challengePool = (track?: TrackId) =>
  LESSONS.filter((l) => !track || l.trackId === track)
    .flatMap((l) => l.activities)
    .filter((a) => a.role === 'independent' && a.kind !== 'choice');

/** Deterministic: the same day shows the same challenge. No timers, no leaderboards. */
export function dailyChallenge(dayKey: string, track?: TrackId): Activity | undefined {
  const pool = challengePool(track);
  return pool.length ? pool[hash('d' + dayKey + (track ?? '')) % pool.length] : undefined;
}
export function weeklyChallenge(weekKey: string, track?: TrackId): Activity[] {
  const pool = challengePool(track);
  const out: Activity[] = [];
  for (let i = 0; out.length < Math.min(3, pool.length) && i < 60; i++) {
    const a = pool[hash('w' + weekKey + (track ?? '') + i) % pool.length];
    if (!out.includes(a)) out.push(a);
  }
  return out;
}
export const challengePoolFor = challengePool;

/* ------------------------------ stats (for docs and tests) ------------------------------ */
export const STATS = () => ({
  tracks: TRACKS.length,
  modules: MODULES.length,
  lessons: LESSONS.length,
  activities: ACTIVITIES.length,
  questions: QUESTION_BANK.length,
  projects: PROJECTS.length + LESSONS.length,
  templates: TEMPLATE_COUNT,
});
