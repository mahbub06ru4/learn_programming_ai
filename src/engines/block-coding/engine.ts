import type { Block, BlockType, L } from '@/types';

export type Dir = 'N' | 'E' | 'S' | 'W';
const DIRS: Dir[] = ['N', 'E', 'S', 'W'];
const VEC: Record<Dir, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };

export interface Step {
  x: number;
  y: number;
  dir: Dir;
  kind: 'start' | 'move' | 'turn' | 'say' | 'bump' | 'star' | 'goal' | 'score' | 'sound' | 'bg';
  text?: string;
  /** 1-based number of the block (in reading order) that produced this step */
  block?: number;
}

export type RunStatus = 'goal' | 'wall' | 'notReached' | 'tooLong' | 'tooManyBlocks' | 'missingBlock' | 'starsMissing' | 'empty';

export interface RunResult {
  status: RunStatus;
  steps: Step[];
  stars: number;
  totalStars: number;
  score: number;
  blockCount: number;
  /** reading-order number of the block that failed (for wall bumps) */
  failBlock?: number;
  message: L;
  success: boolean;
}

export interface MazeSpec {
  grid: string[];
  startDir: Dir;
  maxBlocks?: number;
  mustUse?: BlockType;
  collectAll?: boolean;
}

export const countBlocks = (p: Block[]): number => p.reduce((n, b) => n + 1 + (b.children ? countBlocks(b.children) : 0), 0);
export const containsBlock = (p: Block[], t: BlockType): boolean => p.some((b) => b.t === t || (b.children ? containsBlock(b.children, t) : false));

export function parseGrid(grid: string[]) {
  let start = { x: 0, y: 0 };
  let goal = { x: -1, y: -1 };
  const stars = new Set<string>();
  grid.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === 'S') start = { x, y };
      if (c === 'G') goal = { x, y };
      if (c === '*') stars.add(`${x},${y}`);
    })
  );
  return { start, goal, stars, w: grid[0]?.length ?? 0, h: grid.length };
}

const isWall = (grid: string[], x: number, y: number) => y < 0 || y >= grid.length || x < 0 || x >= grid[y].length || grid[y][x] === '#';
const turn = (d: Dir, by: 1 | -1): Dir => DIRS[(DIRS.indexOf(d) + by + 4) % 4];

const MSG = {
  empty: { bn: 'আগে কিছু block যোগ করো, তারপর Run চাপো।', en: 'Add some blocks first, then press Run.' },
  tooMany: (n: number, max: number): L => ({
    bn: `তুমি ${n}টি block ব্যবহার করেছ, কিন্তু এখানে সর্বোচ্চ ${max}টি বলা আছে। Repeat ব্যবহার করে ছোট করতে পারো?`,
    en: `You used ${n} blocks but the limit is ${max}. Can a Repeat block make it shorter?`,
  }),
  missing: (t: BlockType): L => ({
    bn: `এই challenge-এ ${blockLabel(t).bn} block ব্যবহার করতে হবে।`,
    en: `This challenge needs the “${blockLabel(t).en}” block.`,
  }),
  goal: { bn: 'দারুণ! Robot লক্ষ্যে পৌঁছেছে।', en: 'Great! The robot reached the goal.' },
  notReached: { bn: 'Robot থেমে গেছে, কিন্তু লক্ষ্যে পৌঁছায়নি। আরও নির্দেশ লাগবে কি?', en: 'The robot stopped but did not reach the goal. Does it need more instructions?' },
  tooLong: { bn: 'প্রোগ্রামটি অনেক বেশি ধাপ নিচ্ছে — হয়তো loop কখনো থামছে না।', en: 'The program took too many steps — maybe a loop never stops.' },
  stars: { bn: 'লক্ষ্যে পৌঁছেছ, কিন্তু সব তারা (★) নেওয়া হয়নি।', en: 'You reached the goal, but not every star (★) was collected.' },
};

export function blockLabel(t: BlockType): L {
  const m: Record<BlockType, L> = {
    fwd: { bn: 'সামনে যাও', en: 'Move forward' },
    back: { bn: 'পেছনে যাও', en: 'Move backward' },
    left: { bn: 'বামে ঘোরো', en: 'Turn left' },
    right: { bn: 'ডানে ঘোরো', en: 'Turn right' },
    say: { bn: 'বলো', en: 'Say' },
    repeat: { bn: 'পুনরাবৃত্তি', en: 'Repeat' },
    until: { bn: 'লক্ষ্যে না পৌঁছানো পর্যন্ত পুনরাবৃত্তি', en: 'Repeat until goal' },
    if: { bn: 'যদি', en: 'If' },
    score: { bn: 'স্কোর বাড়াও', en: 'Change score' },
    sound: { bn: 'শব্দ বাজাও', en: 'Play sound' },
    bg: { bn: 'পটভূমি বদলাও', en: 'Change background' },
  };
  return m[t];
}

/** Runs a block program on a grid. Pure and deterministic — used by the UI and by unit tests. */
export function runProgram(program: Block[], spec: MazeSpec): RunResult {
  const { start, goal, stars: starSet, } = parseGrid(spec.grid);
  const totalStars = starSet.size;
  const collected = new Set<string>();
  const blockCount = countBlocks(program);
  const steps: Step[] = [];
  let { x, y } = start;
  let dir = spec.startDir;
  let score = 0;
  let counter = 0;
  let failBlock: number | undefined;
  let bumped = false;
  let tooLong = false;

  const base = (kind: Step['kind'], block?: number, text?: string): Step => ({ x, y, dir, kind, block, text });
  steps.push(base('start'));

  const result = (status: RunStatus, message: L): RunResult => ({
    status,
    steps,
    stars: collected.size,
    totalStars,
    score,
    blockCount,
    failBlock,
    message,
    success: status === 'goal',
  });

  if (program.length === 0) return result('empty', MSG.empty);
  if (spec.maxBlocks && blockCount > spec.maxBlocks) return result('tooManyBlocks', MSG.tooMany(blockCount, spec.maxBlocks));
  if (spec.mustUse && !containsBlock(program, spec.mustUse)) return result('missingBlock', MSG.missing(spec.mustUse));

  const atGoal = () => x === goal.x && y === goal.y;
  const ahead = (): [number, number] => [x + VEC[dir][0], y + VEC[dir][1]];

  const move = (sign: 1 | -1, n: number) => {
    const [dx, dy] = VEC[dir];
    const nx = x + dx * sign;
    const ny = y + dy * sign;
    if (isWall(spec.grid, nx, ny)) {
      bumped = true;
      failBlock = n;
      steps.push(base('bump', n));
      return;
    }
    x = nx;
    y = ny;
    steps.push(base('move', n));
    const key = `${x},${y}`;
    if (starSet.has(key) && !collected.has(key)) {
      collected.add(key);
      steps.push(base('star', n));
    }
  };

  /** numbering follows reading order so the UI can point at "block #3" */
  const numbered = new Map<Block, number>();
  const number = (p: Block[]) => p.forEach((b) => { numbered.set(b, ++counter); if (b.children) number(b.children); });
  number(program);

  const exec = (p: Block[]): void => {
    for (const b of p) {
      if (bumped || tooLong) return;
      if (steps.length > 600) { tooLong = true; return; }
      const n = numbered.get(b)!;
      switch (b.t) {
        case 'fwd': move(1, n); break;
        case 'back': move(-1, n); break;
        case 'left': dir = turn(dir, -1); steps.push(base('turn', n)); break;
        case 'right': dir = turn(dir, 1); steps.push(base('turn', n)); break;
        case 'say': steps.push(base('say', n, b.text || '…')); break;
        case 'sound': steps.push(base('sound', n, b.text || '♪')); break;
        case 'bg': steps.push(base('bg', n, b.text)); break;
        case 'score': score += b.n ?? 1; steps.push(base('score', n)); break;
        case 'repeat': {
          const times = Math.max(0, Math.min(b.n ?? 2, 50));
          for (let i = 0; i < times && !bumped && !tooLong; i++) exec(b.children ?? []);
          break;
        }
        case 'until': {
          let guard = 0;
          while (!atGoal() && !bumped && !tooLong && guard++ < 100) {
            const before = steps.length;
            exec(b.children ?? []);
            if (steps.length === before) break; // empty body: avoid infinite loop
          }
          if (guard >= 100) tooLong = true;
          break;
        }
        case 'if': {
          const [ax, ay] = ahead();
          const cond = b.cond ?? 'clear';
          const ok = cond === 'clear' ? !isWall(spec.grid, ax, ay) : cond === 'wall' ? isWall(spec.grid, ax, ay) : starSet.has(`${ax},${ay}`) && !collected.has(`${ax},${ay}`);
          if (ok) exec(b.children ?? []);
          break;
        }
      }
    }
  };
  exec(program);

  if (bumped) {
    const wallMsg: L = {
      bn: `Robot দেয়ালে ধাক্কা খেয়েছে — ${failBlock} নম্বর block-এ (${blockLabel(program_find(program, numbered, failBlock!)?.t ?? 'fwd').bn})। ওর আগের মোড় বা ধাপ গুনে দেখো।`,
      en: `The robot bumped into a wall at block #${failBlock} (${blockLabel(program_find(program, numbered, failBlock!)?.t ?? 'fwd').en}). Check the turns and steps before it.`,
    };
    return result('wall', wallMsg);
  }
  if (tooLong) return result('tooLong', MSG.tooLong);
  if (goal.x >= 0 && atGoal()) {
    steps.push(base('goal'));
    if (spec.collectAll && collected.size < totalStars) return result('starsMissing', MSG.stars);
    return result('goal', MSG.goal);
  }
  return result('notReached', MSG.notReached);
}

function program_find(_p: Block[], numbered: Map<Block, number>, n: number): Block | undefined {
  for (const [b, i] of numbered) if (i === n) return b;
  return undefined;
}

/* ------------------------------------------------------------------ */
/* Program editing helpers (immutable, path-based)                     */
/* ------------------------------------------------------------------ */
export type Path = number[]; // indexes through children

export function getList(p: Block[], path: Path): Block[] {
  let list = p;
  for (const i of path) list = list[i].children ?? [];
  return list;
}
export function updateList(p: Block[], path: Path, fn: (l: Block[]) => Block[]): Block[] {
  if (path.length === 0) return fn(p);
  const [i, ...rest] = path;
  return p.map((b, k) => (k === i ? { ...b, children: updateList(b.children ?? [], rest, fn) } : b));
}
export const isContainer = (t: BlockType) => t === 'repeat' || t === 'until' || t === 'if';

export function makeBlock(t: BlockType): Block {
  switch (t) {
    case 'repeat': return { t, n: 3, children: [] };
    case 'until': return { t, children: [] };
    case 'if': return { t, cond: 'clear', children: [] };
    case 'say': return { t, text: 'Hello!' };
    case 'sound': return { t, text: '♪' };
    case 'bg': return { t, text: '🌆' };
    case 'score': return { t, n: 1 };
    default: return { t };
  }
}

/* ------------------------------------------------------------------ */
/* Procedural mazes for adaptive practice                              */
/* ------------------------------------------------------------------ */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 0xffffffff;
  };
}

/** Generates a solvable perfect maze. size = number of cells per side (3..7). Start top-left, goal bottom-right. */
export function generateMaze(size: number, seed: number): string[] {
  const r = rng(seed);
  const W = size * 2 + 1;
  const g: string[][] = Array.from({ length: W }, () => Array(W).fill('#'));
  const seen = new Set<string>();
  const stack: [number, number][] = [[0, 0]];
  seen.add('0,0');
  g[1][1] = '.';
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const opts = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][])
      .map(([dx, dy]) => [cx + dx, cy + dy, dx, dy] as const)
      .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < size && ny < size && !seen.has(`${nx},${ny}`));
    if (!opts.length) { stack.pop(); continue; }
    const [nx, ny, dx, dy] = opts[Math.floor(r() * opts.length)];
    g[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = '.';
    g[ny * 2 + 1][nx * 2 + 1] = '.';
    seen.add(`${nx},${ny}`);
    stack.push([nx, ny]);
  }
  g[1][1] = 'S';
  g[W - 2][W - 2] = 'G';
  return g.map((row) => row.join(''));
}

/** Shortest path (BFS) converted to a flat block program (forward / left / right). Used for solutions & tests. */
export function solveMaze(grid: string[], startDir: Dir): Block[] | null {
  const { start, goal } = parseGrid(grid);
  type Node = { x: number; y: number; d: Dir; prog: Block[] };
  const q: Node[] = [{ ...start, d: startDir, prog: [] }];
  const seen = new Set<string>([`${start.x},${start.y},${startDir}`]);
  while (q.length) {
    const n = q.shift()!;
    if (n.x === goal.x && n.y === goal.y) return n.prog;
    const next: Node[] = [];
    const [dx, dy] = VEC[n.d];
    if (!isWall(grid, n.x + dx, n.y + dy)) next.push({ x: n.x + dx, y: n.y + dy, d: n.d, prog: [...n.prog, { t: 'fwd' }] });
    next.push({ ...n, d: turn(n.d, -1), prog: [...n.prog, { t: 'left' }] });
    next.push({ ...n, d: turn(n.d, 1), prog: [...n.prog, { t: 'right' }] });
    for (const m of next) {
      const k = `${m.x},${m.y},${m.d}`;
      if (!seen.has(k)) { seen.add(k); q.push(m); }
    }
  }
  return null;
}
