import type { ActivityKind, BadgeDef, Lesson, Project, SkillId } from '@/types';
import type { Progress } from './state';

/**
 * Mastery model (see MASTER_PROMPT §10): a skill is "mastered" only when a student has shown ALL FOUR:
 *  1. concept   — passed a knowledge check (≥ 60 %) in a lesson that teaches the skill
 *  2. practical — solved a guided/explore activity for the skill
 *  3. independent — solved an independent challenge for the skill
 *  4. project   — completed a project that uses the skill
 * MCQ results alone can never mark a practical skill as mastered.
 */
export interface Evidence {
  concept: boolean;
  practical: boolean;
  independent: boolean;
  project: boolean;
}
export const evidenceCount = (e: Evidence) => Number(e.concept) + Number(e.practical) + Number(e.independent) + Number(e.project);
export const isMastered = (e: Evidence) => evidenceCount(e) === 4;

export function skillEvidence(p: Progress, lessons: Lesson[], projects: Project[]): Record<SkillId, Evidence> {
  const out: Record<SkillId, Evidence> = {};
  const get = (s: SkillId) => (out[s] ??= { concept: false, practical: false, independent: false, project: false });
  for (const l of lessons) {
    const rec = p.lessons[l.id];
    for (const s of l.skills) {
      const e = get(s);
      if (rec && rec.quizBest >= 0.6) e.concept = true;
      for (const a of l.activities) {
        if (p.activities[a.id]?.solved) {
          if (a.role === 'independent') e.independent = true;
          else e.practical = true;
        }
      }
      if (rec?.projectDone) e.project = true;
    }
  }
  for (const pr of projects) {
    if (p.projects[pr.id]?.done) for (const s of pr.skills) get(s).project = true;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */
export const BADGES: BadgeDef[] = [
  { id: 'first-steps', emoji: '👣', name: { bn: 'First Steps', en: 'First Steps' }, description: { bn: 'প্রথম activity সমাধান করেছ!', en: 'Solved your first activity!' } },
  { id: 'logic-explorer', emoji: '🧭', name: { bn: 'Logic Explorer', en: 'Logic Explorer' }, description: { bn: '৩টি পাঠ শেষ করেছ।', en: 'Completed 3 lessons.' } },
  { id: 'loop-master', emoji: '🔁', name: { bn: 'Loop Master', en: 'Loop Master' }, description: { bn: 'Loop-এর ২টি পাঠ শেষ করেছ।', en: 'Completed 2 lessons about loops.' } },
  { id: 'debugging-detective', emoji: '🕵️', name: { bn: 'Debugging Detective', en: 'Debugging Detective' }, description: { bn: '২টি bug খুঁজে ঠিক করেছ।', en: 'Found and fixed 2 bugs.' } },
  { id: 'scratch-creator', emoji: '🐱', name: { bn: 'Scratch Creator', en: 'Scratch Creator' }, description: { bn: 'Scratch/ScratchJr-ভিত্তিক একটি project বানিয়েছ।', en: 'Built a Scratch / ScratchJr style project.' } },
  { id: 'python-explorer', emoji: '🐍', name: { bn: 'Python Explorer', en: 'Python Explorer' }, description: { bn: '২টি Python কাজ নিজে লিখে চালিয়েছ।', en: 'Solved 2 Python tasks by running real code.' } },
  { id: 'web-designer', emoji: '🎨', name: { bn: 'Web Designer', en: 'Web Designer' }, description: { bn: '২টি ওয়েব-ডিজাইন কাজ করেছ।', en: 'Completed 2 web-design tasks.' } },
  { id: 'ai-explorer', emoji: '🤖', name: { bn: 'AI Explorer', en: 'AI Explorer' }, description: { bn: 'AI শ্রেণিবিন্যাস simulator সফল করেছ।', en: 'Completed the AI classification simulator.' } },
  { id: 'cyber-safety-champion', emoji: '🛡️', name: { bn: 'Cyber Safety Champion', en: 'Cyber Safety Champion' }, description: { bn: 'নিরাপদ ইন্টারনেটের পাঠ ভালোভাবে শেষ করেছ।', en: 'Finished the online-safety lesson well.' } },
  { id: 'young-innovator', emoji: '🚀', name: { bn: 'Young Innovator', en: 'Young Innovator' }, description: { bn: '৩টি project সম্পন্ন করেছ।', en: 'Completed 3 projects.' } },
  { id: 'streak-3', emoji: '🔥', name: { bn: '৩ দিনের ধারা', en: '3-day streak' }, description: { bn: 'টানা ৩ দিন শিখেছ।', en: 'Learned 3 days in a row.' } },
];

export interface BadgeCtx {
  lessons: Lesson[];
  kindOf: (activityId: string) => ActivityKind | undefined;
  projects: Project[];
}

export function earnedBadges(p: Progress, c: BadgeCtx): string[] {
  const solved = Object.entries(p.activities).filter(([, a]) => a.solved).map(([id]) => id);
  const kindCount = (k: ActivityKind) => solved.filter((id) => c.kindOf(id) === k).length;
  const done = c.lessons.filter((l) => p.lessons[l.id]?.completed);
  const withTag = (tag: string) => done.filter((l) => l.tags.includes(tag));
  const projectsDone =
    c.lessons.filter((l) => p.lessons[l.id]?.projectDone).length + c.projects.filter((x) => p.projects[x.id]?.done).length;
  const out: string[] = [];
  if (solved.length >= 1) out.push('first-steps');
  if (done.length >= 3) out.push('logic-explorer');
  if (withTag('loops').length >= 2) out.push('loop-master');
  if (kindCount('bug') >= 2) out.push('debugging-detective');
  if (c.lessons.some((l) => l.tags.includes('scratch') && p.lessons[l.id]?.projectDone)) out.push('scratch-creator');
  if (kindCount('python') >= 2) out.push('python-explorer');
  if (kindCount('web') >= 2) out.push('web-designer');
  if (kindCount('classify') >= 1) out.push('ai-explorer');
  if (withTag('cyber').some((l) => (p.lessons[l.id]?.quizBest ?? 0) >= 0.6)) out.push('cyber-safety-champion');
  if (projectsDone >= 3) out.push('young-innovator');
  if (p.streak.best >= 3) out.push('streak-3');
  return out;
}
