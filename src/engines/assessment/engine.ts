import type { AssessmentAttempt } from '@/engines/progress/state';
import type { Question } from '@/types';

/** Small seeded shuffle so a quiz can be reproduced (and tested) but still feels random between attempts. */
export function seeded(seed: number) {
  let s = (seed >>> 0) || 123456789;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 0xffffffff;
  };
}

export function shuffle<T>(arr: readonly T[], seed: number): T[] {
  const r = seeded(seed);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export interface PreparedQuestion {
  q: Question;
  /** options in display order: each entry is the index in q.options */
  order: number[];
}

/** Randomises question order AND the order of the answer options. */
export function prepare(questions: Question[], count: number, seed: number): PreparedQuestion[] {
  return shuffle(questions, seed)
    .slice(0, count)
    .map((q, i) => ({ q, order: shuffle(q.options.map((_, k) => k), seed + i * 7919 + 1) }));
}

export interface Graded {
  correct: number;
  total: number;
  pct: number;
  bySkill: AssessmentAttempt['bySkill'];
  wrong: string[];
}

/** answers[i] = index chosen in DISPLAY order (or -1 if skipped) */
export function grade(prepared: PreparedQuestion[], answers: number[]): Graded {
  const bySkill: Graded['bySkill'] = {};
  const wrong: string[] = [];
  let correct = 0;
  prepared.forEach((p, i) => {
    const chosen = answers[i] >= 0 ? p.order[answers[i]] : -1;
    const ok = chosen === p.q.answer;
    const cell = (bySkill[p.q.skill] ??= [0, 0]);
    cell[1]++;
    if (ok) {
      correct++;
      cell[0]++;
    } else wrong.push(p.q.id);
  });
  return { correct, total: prepared.length, pct: prepared.length ? correct / prepared.length : 0, bySkill, wrong };
}

/** Strengths and weaknesses across all attempts. */
export function skillSummary(attempts: AssessmentAttempt[]) {
  const agg: Record<string, [number, number]> = {};
  for (const a of attempts) for (const [k, [c, t]] of Object.entries(a.bySkill)) {
    const cell = (agg[k] ??= [0, 0]);
    cell[0] += c;
    cell[1] += t;
  }
  return Object.entries(agg)
    .map(([skill, [c, t]]) => ({ skill, correct: c, total: t, pct: t ? c / t : 0 }))
    .sort((a, b) => a.pct - b.pct);
}

/** Repeated mistakes: questions answered wrong in 2+ attempts. */
export function repeatedMistakes(attempts: AssessmentAttempt[]): string[] {
  const count: Record<string, number> = {};
  for (const a of attempts) for (const id of a.wrong) count[id] = (count[id] ?? 0) + 1;
  return Object.entries(count).filter(([, n]) => n >= 2).map(([id]) => id);
}
