import type {
  Activity, ActivityRole, BinaryActivity, Block, BlockType, BugActivity, ChoiceActivity, ClassifyActivity, DemoActivity, Difficulty,
  L as LT, MatchActivity, MazeActivity, PredictActivity, PythonActivity, Question, RuleActivity, SequenceActivity, SortActivity,
  SqlActivity, WebActivity, WebCheck,
} from '@/types';

export const L = (bn: string, en: string): LT => ({ bn, en });
export const Ls = (...pairs: [string, string][]): LT[] => pairs.map(([bn, en]) => L(bn, en));

/**
 * ACTIVITY TEMPLATES — 26 reusable factories.
 * Every lesson, project and challenge is built from these, so adding a new activity is one function call
 * (see README → "How to add an activity").
 */
interface Base {
  id: string;
  title: LT;
  prompt: LT;
  role?: ActivityRole;
  difficulty?: Difficulty;
  hints?: LT[];
  explain?: LT;
}
const base = (b: Base) => ({ role: 'guided' as ActivityRole, difficulty: 'easy' as Difficulty, hints: [] as LT[], ...b });

export const T = {
  /* 1 */ sequence: (b: Base & { items: LT[]; wrongNotes?: LT[] }): SequenceActivity => ({ kind: 'sequence', ...base(b), items: b.items }),
  /* 2 */ choice: (b: Base & { options: LT[]; answers: number[]; scenario?: LT; why?: LT[] }): ChoiceActivity => ({ kind: 'choice', variant: 'standard', ...base(b), options: b.options, answers: b.answers }),
  /* 3 */ trueFalse: (b: Base & { answer: boolean }): ChoiceActivity => ({
    kind: 'choice', variant: 'true-false', ...base(b),
    options: [L('সত্য ✓', 'True ✓'), L('মিথ্যা ✗', 'False ✗')],
    answers: [b.answer ? 0 : 1],
  }),
  /* 4 */ scenario: (b: Base & { scenario: LT; options: LT[]; answers: number[]; why?: LT[] }): ChoiceActivity => ({ kind: 'choice', variant: 'cyber', ...base({ role: 'independent', difficulty: 'medium', ...b }), scenario: b.scenario, options: b.options, answers: b.answers, why: b.why }),
  /* 5 */ match: (b: Base & { pairs: [LT, LT][] }): MatchActivity => ({ kind: 'match', ...base(b), pairs: b.pairs }),
  /* 6 */ sort: (b: Base & { buckets: LT[]; items: { label: LT; bucket: number }[] }): SortActivity => ({ kind: 'sort', ...base(b), buckets: b.buckets, items: b.items }),
  /* 7 */ maze: (b: Base & MazeOpts): MazeActivity => ({ kind: 'maze', startDir: 'E', allowed: ['fwd', 'left', 'right'], theme: 'robot', ...base(b), grid: b.grid, solution: b.solution, ...pick(b) }),
  /* 8 */ loopLine: (b: Base & { cells: number; maxBlocks?: number; character?: string; solution?: Block[] }): MazeActivity => ({
    kind: 'maze', startDir: 'E', theme: 'scratch', character: b.character ?? '🐱', allowed: ['fwd', 'repeat'], maxBlocks: b.maxBlocks ?? 2, mustUse: 'repeat',
    ...base(b), grid: ['#'.repeat(b.cells + 2), '#S' + '.'.repeat(b.cells - 2) + 'G#', '#'.repeat(b.cells + 2)],
    solution: b.solution ?? [{ t: 'repeat', n: b.cells - 1, children: [{ t: 'fwd' }] }],
  }),
  /* 9 */ collectStars: (b: Base & MazeOpts): MazeActivity => ({ kind: 'maze', startDir: 'E', allowed: ['fwd', 'left', 'right', 'repeat'], theme: 'scratch', collectAll: true, ...base(b), grid: b.grid, solution: b.solution, ...pick(b) }),
  /* 10 */ untilGoal: (b: Base & MazeOpts): MazeActivity => ({ kind: 'maze', startDir: 'E', allowed: ['fwd', 'left', 'right', 'until', 'if'], theme: 'robot', ...base(b), grid: b.grid, solution: b.solution, ...pick(b) }),
  /* 11 */ conditionMaze: (b: Base & MazeOpts): MazeActivity => ({ kind: 'maze', startDir: 'E', allowed: ['fwd', 'right', 'until', 'if'], theme: 'robot', mustUse: 'if', ...base(b), grid: b.grid, solution: b.solution, ...pick(b) }),
  /* 12 */ bug: (b: Base & { lang?: BugActivity['lang']; lines: string[]; bugLine: number; bugWhy: LT; fixes: string[]; correctFix: number }): BugActivity => ({ kind: 'bug', lang: b.lang ?? 'python', ...base({ role: 'independent', difficulty: 'medium', ...b }), lines: b.lines, bugLine: b.bugLine, bugWhy: b.bugWhy, fixes: b.fixes, correctFix: b.correctFix }),
  /* 13 */ bugText: (b: Base & { lines: string[]; bugLine: number; bugWhy: LT; fixes: string[]; correctFix: number }): BugActivity => ({ kind: 'bug', lang: 'text', ...base({ role: 'guided', ...b }), lines: b.lines, bugLine: b.bugLine, bugWhy: b.bugWhy, fixes: b.fixes, correctFix: b.correctFix }),
  /* 14 */ bugWeb: (b: Base & { lang: 'html' | 'css' | 'js'; lines: string[]; bugLine: number; bugWhy: LT; fixes: string[]; correctFix: number }): BugActivity => ({ kind: 'bug', ...base({ role: 'independent', difficulty: 'medium', ...b }), lang: b.lang, lines: b.lines, bugLine: b.bugLine, bugWhy: b.bugWhy, fixes: b.fixes, correctFix: b.correctFix }),
  /* 15 */ predict: (b: Base & { code: string; answers: string[]; options?: string[]; codeLang?: 'python' | 'text' | 'js'; canRun?: boolean }): PredictActivity => ({ kind: 'predict', codeLang: b.codeLang ?? 'python', canRun: b.canRun ?? (b.codeLang ?? 'python') === 'python', ...base(b), code: b.code, answers: b.answers, options: b.options }),
  /* 16 */ predictChoice: (b: Base & { code: string; options: string[]; answer: string; codeLang?: 'python' | 'text' | 'js' }): PredictActivity => ({ kind: 'predict', codeLang: b.codeLang ?? 'python', canRun: (b.codeLang ?? 'python') === 'python', ...base(b), code: b.code, answers: [b.answer], options: b.options }),
  /* 17 */ pythonFill: (b: Base & { starter: string; solution: string; tests: PythonActivity['tests']; expectedPreview?: string; mustContain?: string[] }): PythonActivity => ({ kind: 'python', mode: 'fill', ...base(b), starter: b.starter, solution: b.solution, tests: b.tests, expectedPreview: b.expectedPreview, mustContain: b.mustContain }),
  /* 18 */ pythonWrite: (b: Base & { starter: string; solution: string; tests: PythonActivity['tests']; expectedPreview?: string; mustContain?: string[] }): PythonActivity => ({ kind: 'python', mode: 'write', ...base({ role: 'independent', difficulty: 'medium', ...b }), starter: b.starter, solution: b.solution, tests: b.tests, expectedPreview: b.expectedPreview, mustContain: b.mustContain }),
  /* 19 */ web: (b: Base & { html: string; css?: string; js?: string; editors?: WebActivity['editors']; checks: WebCheck[]; solution: Partial<WebActivity['solution']> }): WebActivity => ({
    kind: 'web', ...base(b), html: b.html, css: b.css ?? '', js: b.js ?? '', editors: b.editors ?? ['html', 'css'], checks: b.checks,
    solution: { html: b.solution.html ?? b.html, css: b.solution.css ?? b.css ?? '', js: b.solution.js ?? b.js ?? '' },
  }),
  /* 20 */ webCss: (b: Base & { html: string; css: string; checks: WebCheck[]; solutionCss: string }): WebActivity => ({
    kind: 'web', ...base(b), html: b.html, css: b.css, js: '', editors: ['css'], checks: b.checks, solution: { html: b.html, css: b.solutionCss, js: '' },
  }),
  /* 21 */ sql: (b: Base & { dataset: 'school' | 'shop'; starter: string; solution: string; ordered?: boolean }): SqlActivity => ({ kind: 'sql', ...base({ role: 'independent', difficulty: 'medium', ...b }), dataset: b.dataset, starter: b.starter, solution: b.solution, ordered: b.ordered }),
  /* 22 */ sqlModify: (b: Base & { dataset: 'school' | 'shop'; starter: string; solution: string; verify: string }): SqlActivity => ({ kind: 'sql', ...base({ role: 'independent', difficulty: 'advanced', ...b }), dataset: b.dataset, starter: b.starter, solution: b.solution, verify: b.verify }),
  /* 23 */ classify: (b: Base & { set: ClassifyActivity['set'] }): ClassifyActivity => ({ kind: 'classify', ...base(b), set: b.set }),
  /* 24 */ rules: (b: Base & { sim: RuleActivity['sim'] }): RuleActivity => ({ kind: 'rules', ...base({ role: 'independent', difficulty: 'medium', ...b }), sim: b.sim }),
  /* 25 */ binary: (b: Base & { targets: number[]; bits?: number }): BinaryActivity => ({ kind: 'binary', ...base(b), targets: b.targets, bits: b.bits ?? 4 }),
  /* 26 */ trace: (b: Base & Omit<DemoActivity, 'kind' | keyof Base>): DemoActivity => ({ kind: 'trace', ...base(b), code: b.code, states: b.states, question: b.question, options: b.options, answer: b.answer }),
};

interface MazeOpts {
  grid: string[];
  solution: Block[];
  startDir?: 'N' | 'E' | 'S' | 'W';
  allowed?: BlockType[];
  maxBlocks?: number;
  mustUse?: BlockType;
  collectAll?: boolean;
  character?: string;
  theme?: 'robot' | 'scratch';
  starter?: Block[];
}
const pick = (b: MazeOpts): Partial<MazeActivity> => {
  const o: Partial<MazeActivity> = {};
  if (b.startDir) o.startDir = b.startDir;
  if (b.allowed) o.allowed = b.allowed;
  if (b.maxBlocks) o.maxBlocks = b.maxBlocks;
  if (b.mustUse) o.mustUse = b.mustUse;
  if (b.collectAll !== undefined) o.collectAll = b.collectAll;
  if (b.character) o.character = b.character;
  if (b.theme) o.theme = b.theme;
  if (b.starter) o.starter = b.starter;
  return o;
};

export const TEMPLATE_COUNT = Object.keys(T).length;

/** Quick question factory. Options are bilingual strings or [bn,en] pairs. */
export type Opt = string | [string, string];
const opt = (o: Opt): LT => (typeof o === 'string' ? { bn: o, en: o } : { bn: o[0], en: o[1] });
export function q(
  id: string,
  skill: string,
  prompt: [string, string],
  options: Opt[],
  answer: number,
  explain: [string, string],
  difficulty: Difficulty = 'easy',
  code?: string
): Question {
  return { id, skill, prompt: L(prompt[0], prompt[1]), options: options.map(opt), answer, explain: L(explain[0], explain[1]), difficulty, code };
}

export const fwd = (n = 1): Block[] => Array.from({ length: n }, () => ({ t: 'fwd' as const }));
export const rep = (n: number, ...children: Block[]): Block => ({ t: 'repeat', n, children });
export const F: Block = { t: 'fwd' };
export const R: Block = { t: 'right' };
export const Lf: Block = { t: 'left' };

export type { Activity };
