import { describe, expect, it } from 'vitest';
import { SETS, accuracy, correctLabels, predict, type Labels } from '@/engines/ai/classifier';
import { generateMaze, parseGrid, runProgram, solveMaze } from '@/engines/block-coding/engine';
import { grade, prepare, repeatedMistakes, shuffle, skillSummary } from '@/engines/assessment/engine';
import { BADGES, earnedBadges, isMastered, skillEvidence } from '@/engines/progress/mastery';
import { type AssessmentAttempt, LESSON_XP, activityXp, bumpStreak, defaultProgress, levelFromXp, parseImport, sanitize, weekKey } from '@/engines/progress/state';
import { SIMS, evaluateRule } from '@/engines/sim/rules';
import { buildSrcDoc } from '@/engines/web-playground/engine';
import { LESSONS, PROJECTS, QUESTION_BANK, kindOf } from '@/curriculum';
import type { Block } from '@/types';

const F: Block = { t: 'fwd' };

describe('block engine', () => {
  const spec = { grid: ['#####', '#S.G#', '#####'], startDir: 'E' as const };
  it('reaches the goal', () => expect(runProgram([F, F], spec).status).toBe('goal'));
  it('detects a wall bump', () => expect(runProgram([F, F, F], spec).status).toBe('wall'));
  it('detects not reached and empty programs', () => {
    expect(runProgram([F], spec).status).toBe('notReached');
    expect(runProgram([], spec).status).toBe('empty');
  });
  it('enforces block limits and required blocks', () => {
    const rep2: Block = { t: 'repeat', n: 2, children: [F] };
    expect(runProgram([rep2], { ...spec, maxBlocks: 1 }).status).toBe('tooManyBlocks');
    expect(runProgram([F, F], { ...spec, mustUse: 'repeat' }).status).toBe('missingBlock');
    expect(runProgram([rep2], { ...spec, mustUse: 'repeat' }).success).toBe(true);
  });
  it('stops infinite loops safely', () => {
    const r = runProgram([{ t: 'until', children: [{ t: 'left' }] }], spec);
    expect(r.status).toBe('tooLong');
  });
  it('generates solvable mazes for many seeds and sizes', () => {
    for (const size of [5, 7, 9]) {
      for (let seed = 1; seed <= 25; seed++) {
        const g = generateMaze(size, seed);
        const { start, goal } = parseGrid(g);
        expect(goal.x).toBeGreaterThanOrEqual(0);
        expect(start).not.toEqual(goal);
        const sol = solveMaze(g, 'E');
        expect(sol, `size ${size} seed ${seed}`).not.toBeNull();
        expect(runProgram(sol!, { grid: g, startDir: 'E' }).status).toBe('goal');
      }
    }
  });
});

describe('progress rules', () => {
  it('XP never rewards speed, only understanding and persistence', () => {
    expect(activityXp({ solved: true, reviewed: false, attempts: 1, hints: 0 }, true)).toBe(15);
    expect(activityXp({ solved: true, reviewed: false, attempts: 4, hints: 2 }, true)).toBe(15);
    expect(activityXp({ solved: true, reviewed: false, attempts: 2, hints: 1 }, true)).toBe(10);
    expect(activityXp({ solved: false, reviewed: true, attempts: 3, hints: 3 }, true)).toBe(3);
    expect(activityXp({ solved: true, reviewed: false, attempts: 1, hints: 0 }, false)).toBe(2);
    expect(LESSON_XP).toBeGreaterThan(0);
  });
  it('levels grow monotonically', () => {
    let last = 0;
    for (const xp of [0, 59, 60, 145, 500, 5000]) {
      const l = levelFromXp(xp);
      expect(l.level).toBeGreaterThanOrEqual(last);
      expect(l.into).toBeLessThan(l.need);
      last = l.level;
    }
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(60).level).toBe(2);
  });
  it('streak counts consecutive days and restarts softly', () => {
    const s0 = { count: 0, best: 0, last: '' };
    const s1 = bumpStreak(s0, '2026-03-01');
    const s2 = bumpStreak(s1, '2026-03-02');
    expect(s2.count).toBe(2);
    expect(bumpStreak(s2, '2026-03-02')).toBe(s2);
    const s3 = bumpStreak(s2, '2026-03-05');
    expect(s3.count).toBe(1);
    expect(s3.best).toBe(2);
  });
  it('week keys are ISO weeks', () => {
    expect(weekKey(new Date(2026, 0, 1))).toBe('2026-W01');
  });
  it('sanitize repairs broken data and import validates', () => {
    const p = sanitize({ xp: 'lots', lessons: 5, prefs: { lang: 'fr' } });
    expect(p.xp).toBe(0);
    expect(p.prefs.lang).toMatch(/bn|en/);
    expect(typeof p.lessons).toBe('object');
    expect(parseImport('not json').ok).toBe(false);
    expect(parseImport('[]').ok).toBe(false);
    const good = parseImport(JSON.stringify({ ...defaultProgress(), xp: 120 }));
    expect(good.ok && good.data.xp).toBe(120);
  });
  it('mastery needs all four kinds of evidence', () => {
    const p = defaultProgress();
    const lesson = LESSONS.find((l) => l.id === 'yc-10')!;
    p.lessons[lesson.id] = { completed: true, stars: 3, quizBest: 1, quizAttempts: 1, projectDone: true, opened: 1, lastAt: 1, practiceMs: 0 };
    lesson.activities.forEach((a) => (p.activities[a.id] = { solved: true, reviewed: false, attempts: 1, hints: 0, at: 1 }));
    const ev = skillEvidence(p, LESSONS, PROJECTS);
    expect(isMastered(ev['python-logic'])).toBe(true);
    expect(isMastered(skillEvidence(defaultProgress(), LESSONS, PROJECTS)['python-logic'])).toBe(false);
  });
  it('badges are awarded from real progress only', () => {
    const p = defaultProgress();
    const ctx = { lessons: LESSONS, kindOf, projects: PROJECTS };
    expect(earnedBadges(p, ctx)).toEqual([]);
    p.activities['yc-09-a1'] = { solved: true, reviewed: false, attempts: 1, hints: 0, at: 1 };
    p.activities['yc-09-a2'] = { solved: true, reviewed: false, attempts: 1, hints: 0, at: 1 };
    const e = earnedBadges(p, ctx);
    expect(e).toContain('first-steps');
    expect(e).toContain('python-explorer');
    expect(e).not.toContain('streak-3');
    expect(BADGES.every((b) => b.name.bn && b.name.en && b.description.en)).toBe(true);
  });
});

describe('assessment engine', () => {
  it('shuffles reproducibly and keeps all items', () => {
    const a = shuffle([1, 2, 3, 4, 5, 6], 42);
    expect(a).toEqual(shuffle([1, 2, 3, 4, 5, 6], 42));
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('grades by the correct option even when options are shuffled', () => {
    const qs = QUESTION_BANK.slice(0, 8);
    const prepared = prepare(qs, 8, 7);
    const allRight = prepared.map((p) => p.order.indexOf(p.q.answer));
    expect(grade(prepared, allRight).correct).toBe(8);
    const none = prepared.map(() => -1);
    expect(grade(prepared, none).correct).toBe(0);
    const g = grade(prepared, none);
    expect(g.wrong).toHaveLength(8);
  });
  it('summarises skills and repeated mistakes', () => {
    const at: AssessmentAttempt[] = [
      { id: 'a', at: 1, score: 1, total: 2, bySkill: { loops: [1, 2] as [number, number] }, wrong: ['q1'] },
      { id: 'a', at: 2, score: 0, total: 1, bySkill: { loops: [0, 1] as [number, number], html: [1, 1] as [number, number] }, wrong: ['q1'] },
    ];
    const s = skillSummary(at);
    expect(s[0].skill).toBe('loops');
    expect(repeatedMistakes(at)).toEqual(['q1']);
  });
});

describe('simulations', () => {
  it('each IoT simulation is solved by its reference rule and not by a silly rule', () => {
    for (const sim of Object.values(SIMS)) {
      expect(evaluateRule(sim, sim.solution).pass, sim.id).toBe(true);
      expect(evaluateRule(sim, { op: '<', value: sim.min }).pass && evaluateRule(sim, { op: '>', value: sim.max }).pass).toBe(false);
    }
  });
  it('classifier needs labels and accuracy depends on the training data', () => {
    for (const set of Object.values(SETS)) {
      const labels: Labels = {};
      expect(predict(set.test[0], set.train, labels).label).toBeNull();
      set.train.forEach((t) => (labels[t.id] = t.truth));
      expect(correctLabels(set, labels)).toBe(set.train.length);
      const full = accuracy(set, labels);
      expect(full.right / full.total).toBeGreaterThanOrEqual(0.8);
      const wrong: Labels = {};
      set.train.forEach((t) => (wrong[t.id] = t.truth === 0 ? 1 : 0));
      expect(accuracy(set, wrong).right).toBeLessThan(full.right);
    }
  });
});

describe('web preview safety', () => {
  it('always injects a restrictive CSP and keeps student code inside the document', () => {
    const doc = buildSrcDoc('<h1>Hi</h1>', 'h1{color:red}', 'console.log(1)');
    expect(doc).toContain("default-src 'none'");
    expect(doc).toContain('<h1>Hi</h1>');
    expect(doc).toContain('h1{color:red}');
    expect(doc.indexOf('Content-Security-Policy')).toBeLessThan(doc.indexOf('<script>'));
  });
  it('handles full documents', () => {
    const doc = buildSrcDoc('<!doctype html><html><head></head><body><p>x</p></body></html>', 'p{margin:0}', '');
    expect(doc).toContain('Content-Security-Policy');
    expect(doc).toContain('p{margin:0}');
  });
});
