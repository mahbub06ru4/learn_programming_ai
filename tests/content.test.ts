import { describe, expect, it } from 'vitest';
import { ACTIVITIES, ASSESSMENTS, LESSONS, MODULES, PROJECTS, QUESTION_BANK, SKILLS, TEMPLATE_COUNT, TRACKS, dailyChallenge, poolFor, weeklyChallenge } from '@/curriculum';
import { runProgram } from '@/engines/block-coding/engine';
import { allPass, runWebChecks } from '@/engines/web-playground/engine';
import type { L, MazeActivity, WebActivity } from '@/types';

const empty = (l: L | undefined) => !l || !l.bn?.trim() || !l.en?.trim();

describe('curriculum structure', () => {
  it('has four tracks with at least 12 lessons each', () => {
    expect(TRACKS).toHaveLength(4);
    for (const t of TRACKS) expect(LESSONS.filter((l) => l.trackId === t.id).length).toBeGreaterThanOrEqual(12);
  });

  it('has unique ids everywhere', () => {
    const dup = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
    expect(dup(LESSONS.map((l) => l.id))).toEqual([]);
    expect(dup(ACTIVITIES.map((a) => a.id))).toEqual([]);
    expect(dup(QUESTION_BANK.map((x) => x.id))).toEqual([]);
    expect(dup(PROJECTS.map((p) => p.id))).toEqual([]);
    expect(dup(MODULES.map((m) => m.id))).toEqual([]);
  });

  it('every lesson belongs to a real module of its track and uses real skills', () => {
    const skillIds = new Set(SKILLS.map((s) => s.id));
    for (const l of LESSONS) {
      const m = MODULES.find((x) => x.id === l.moduleId);
      expect(m, l.id).toBeTruthy();
      expect(m!.trackId, l.id).toBe(l.trackId);
      for (const s of l.skills) expect(skillIds.has(s), `${l.id} skill ${s}`).toBe(true);
    }
    for (const q of QUESTION_BANK) expect(skillIds.has(q.skill), `${q.id} skill ${q.skill}`).toBe(true);
  });

  it('every lesson has the full 14-step content', () => {
    const missing = LESSONS.filter((l) => !l.activities.some((a) => a.role === 'independent')).map((l) => l.id);
    expect(missing, 'lessons without an independent challenge').toEqual([]);
    const noExplore = LESSONS.filter((l) => !l.activities.some((a) => a.role === 'explore')).map((l) => l.id);
    expect(noExplore, 'lessons without an explore activity').toEqual([]);
    for (const l of LESSONS) {
      expect(l.activities.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.quiz.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.objectives.length, l.id).toBeGreaterThan(0);
      expect(l.demo.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.summary.length, l.id).toBeGreaterThan(0);
      expect(l.project.steps.length, l.id).toBeGreaterThan(0);
      expect(l.definition.length, l.id).toBeGreaterThan(5);
      if (l.project.kind === 'in-app') expect(l.activities.some((a) => a.id === l.project.activityId), `${l.id} project activity`).toBe(true);
    }
  });

  it('all learner-facing text is bilingual and non-empty', () => {
    for (const l of LESSONS) {
      for (const t of [l.title, l.why, l.explain, l.realLife, l.project.title, l.project.brief, ...l.objectives, ...l.summary, ...l.project.steps, ...l.demo.map((d) => d.caption)])
        expect(empty(t), `${l.id}: ${JSON.stringify(t)}`).toBe(false);
      for (const a of l.activities) {
        expect(empty(a.title) || empty(a.prompt), `${a.id} title/prompt`).toBe(false);
        for (const h of a.hints) expect(empty(h), `${a.id} hint`).toBe(false);
      }
    }
    expect(ACTIVITIES.filter((a) => a.hints.length === 0).map((a) => a.id), 'activities without hints').toEqual([]);
    for (const l of []) {
      void l;
    }
    for (const q of QUESTION_BANK) {
      expect(empty(q.prompt) || empty(q.explain), q.id).toBe(false);
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(2);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.options.length);
      for (const o of q.options) expect(empty(o), q.id).toBe(false);
    }
    for (const m of MODULES) expect(empty(m.title), m.id).toBe(false);
  });

  it('has the required amount of content', () => {
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(100);
    expect(TEMPLATE_COUNT).toBeGreaterThanOrEqual(20);
    expect(PROJECTS.length + LESSONS.length).toBeGreaterThanOrEqual(8);
    expect(PROJECTS.length).toBeGreaterThanOrEqual(8);
  });

  it('choice / sort / match / sequence activities are internally consistent', () => {
    for (const a of ACTIVITIES) {
      if (a.kind === 'choice') {
        expect(a.answers.length, a.id).toBeGreaterThan(0);
        a.answers.forEach((i) => expect(i, a.id).toBeLessThan(a.options.length));
      }
      if (a.kind === 'sort') a.items.forEach((it) => expect(it.bucket, a.id).toBeLessThan(a.buckets.length));
      if (a.kind === 'match') expect(a.pairs.length, a.id).toBeGreaterThanOrEqual(2);
      if (a.kind === 'sequence') expect(a.items.length, a.id).toBeGreaterThanOrEqual(3);
      if (a.kind === 'predict') {
        expect(a.answers.length, a.id).toBeGreaterThan(0);
        if (a.options) expect(a.options, a.id).toContain(a.answers[0]);
      }
      if (a.kind === 'bug') {
        expect(a.bugLine, a.id).toBeLessThan(a.lines.length);
        expect(a.correctFix, a.id).toBeLessThan(a.fixes.length);
      }
      if (a.kind === 'trace') {
        expect(a.states.length, a.id).toBe(a.code.length);
        expect(a.answer, a.id).toBeLessThan(a.options.length);
      }
    }
  });

  it('assessments can always be filled and challenges are deterministic', () => {
    for (const a of ASSESSMENTS) {
      if (a.type === 'debugging') expect(a.activityIds!.length).toBeGreaterThan(0);
      else expect(poolFor(a).length, a.id).toBeGreaterThanOrEqual(Math.min(a.questionCount, 4));
    }
    expect(dailyChallenge('2026-01-01')?.id).toBe(dailyChallenge('2026-01-01')?.id);
    expect(weeklyChallenge('2026-W01').length).toBe(3);
  });
});

describe('maze activities are solvable by their own reference solution', () => {
  const mazes = ACTIVITIES.filter((a): a is MazeActivity => a.kind === 'maze');
  it('has maze activities', () => expect(mazes.length).toBeGreaterThan(10));
  for (const m of mazes) {
    it(`${m.id}: solution reaches the goal within the rules`, () => {
      const r = runProgram(m.solution, { grid: m.grid, startDir: m.startDir, maxBlocks: m.maxBlocks, mustUse: m.mustUse, collectAll: m.collectAll });
      expect(r.status, `${m.id}: ${r.message.en}`).toBe('goal');
      expect(r.success).toBe(true);
      // the solution may only use allowed blocks
      const used = new Set<string>();
      const walk = (bs: typeof m.solution) => bs.forEach((b) => (used.add(b.t), b.children && walk(b.children)));
      walk(m.solution);
      for (const t of used) expect(m.allowed, `${m.id} uses ${t}`).toContain(t);
    });
    if (m.starter) {
      it(`${m.id}: starter program is NOT already a solution`, () => {
        const r = runProgram(m.starter!, { grid: m.grid, startDir: m.startDir, maxBlocks: m.maxBlocks, mustUse: m.mustUse, collectAll: m.collectAll });
        expect(r.success).toBe(false);
      });
    }
  }
});

describe('web activities: reference solutions pass, starters do not', () => {
  const webs = ACTIVITIES.filter((a): a is WebActivity => a.kind === 'web');
  it('has web activities', () => expect(webs.length).toBeGreaterThan(8));
  for (const w of webs) {
    it(`${w.id}: solution passes all checks`, () => {
      const res = runWebChecks(w.checks, w.solution);
      expect(res.filter((r) => !r.pass).map((r) => r.check.label.en), w.id).toEqual([]);
    });
    it(`${w.id}: starter does not already pass`, () => {
      expect(allPass(runWebChecks(w.checks, { html: w.html, css: w.css, js: w.js })), w.id).toBe(false);
    });
  }
  for (const p of PROJECTS.filter((x) => x.checks)) {
    it(`project ${p.id}: starter is not already complete`, () => {
      const s = p.starter;
      expect(allPass(runWebChecks(p.checks!, { html: s.html ?? '', css: s.css ?? '', js: s.js ?? '' })), p.id).toBe(false);
    });
  }
});
