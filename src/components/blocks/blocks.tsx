import { useState, type DragEvent } from 'react';
import { ArrowDown, ArrowUp, Minus, Plus, Trash2 } from 'lucide-react';
import type { Block, BlockType } from '@/types';
import { blockLabel, isContainer, makeBlock, parseGrid, updateList, type Dir, type Path, type RunResult } from '@/engines/block-coding/engine';
import { useI18n } from '@/hooks/useI18n';

/* ------------------------------------------------------------------ */
/* Board                                                               */
/* ------------------------------------------------------------------ */
const ARROW: Record<Dir, string> = { N: '▲', E: '►', S: '▼', W: '◄' };

export function MazeBoard({ grid, result, frame, character = '🤖', startDir }: { grid: string[]; result: RunResult | null; frame: number; character?: string; startDir: Dir }) {
  const { x } = useI18n();
  const { start, goal, stars, w } = parseGrid(grid);
  const steps = result?.steps ?? [];
  const cur = frame >= 0 && steps.length ? steps[Math.min(frame, steps.length - 1)] : null;
  const pos = cur ? { x: cur.x, y: cur.y, dir: cur.dir } : { ...start, dir: startDir };
  const got = new Set<string>();
  let said: string | undefined;
  let bg: string | undefined;
  let sound: string | undefined;
  if (cur) {
    for (let i = 0; i <= Math.min(frame, steps.length - 1); i++) {
      const s = steps[i];
      if (s.kind === 'star') got.add(`${s.x},${s.y}`);
      if (s.kind === 'say') said = s.text;
      if (s.kind === 'bg') bg = s.text;
    }
    if (cur.kind === 'sound') sound = cur.text;
  }
  const bump = cur?.kind === 'bump';
  const win = cur?.kind === 'goal';
  return (
    <div className="mx-auto w-full max-w-sm" role="img" aria-label={x('গোলকধাঁধার ছবি', 'Maze board')}>
      <div className="relative grid gap-0.5 rounded-2xl bg-slate-800 p-1.5" style={{ gridTemplateColumns: `repeat(${w}, minmax(0, 1fr))` }}>
        {grid.flatMap((row, y) =>
          [...row].map((c, xx) => {
            const key = `${xx},${y}`;
            const isWall = c === '#';
            const here = pos.x === xx && pos.y === y;
            return (
              <div key={key} className={`relative grid aspect-square place-items-center rounded-md text-[min(5vw,1.4rem)] leading-none ${isWall ? 'bg-slate-600' : bg && !isWall ? 'bg-amber-50' : 'bg-emerald-100'}`}>
                {!isWall && goal.x === xx && goal.y === y && <span aria-hidden>🏁</span>}
                {stars.has(key) && !got.has(key) && !here && <span aria-hidden>⭐</span>}
                {here && (
                  <span className={`relative z-10 ${bump ? 'shake' : ''} ${win ? 'pop' : ''}`} aria-hidden>
                    {character}
                    <span className="absolute -right-1.5 -top-1.5 rounded bg-indigo-700 px-0.5 text-[9px] text-white">{ARROW[pos.dir]}</span>
                  </span>
                )}
              </div>
            );
          })
        )}
        {bg && <span aria-hidden className="pointer-events-none absolute right-2 top-1 text-2xl opacity-80">{bg}</span>}
        {said && <div aria-live="polite" className="pointer-events-none absolute left-1/2 top-1 z-20 -translate-x-1/2 rounded-xl bg-white px-3 py-1 text-sm font-bold text-indigo-900 shadow ring-2 ring-indigo-300">💬 {said}</div>}
        {sound && <span aria-hidden className="pointer-events-none absolute bottom-1 left-2 text-xl">🎵 {sound}</span>}
      </div>
      {result && frame >= 0 && (
        <p className="mt-1 text-center text-xs text-indigo-900/70" aria-live="off">
          {steps.length ? `${x('ধাপ', 'Step')} ${Math.min(frame, steps.length - 1)} / ${steps.length - 1}` : ''}
          {result.totalStars > 0 && ` · ⭐ ${Math.min(got.size, result.totalStars)}/${result.totalStars}`}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */
const ICON: Record<BlockType, string> = { fwd: '⬆️', back: '⬇️', left: '↰', right: '↱', say: '💬', repeat: '🔁', until: '🏁', if: '❓', score: '➕', sound: '🎵', bg: '🎨' };
const COLOR: Record<BlockType, string> = {
  fwd: 'bg-blue-100 ring-blue-300', back: 'bg-blue-100 ring-blue-300', left: 'bg-sky-100 ring-sky-300', right: 'bg-sky-100 ring-sky-300',
  say: 'bg-purple-100 ring-purple-300', sound: 'bg-pink-100 ring-pink-300', bg: 'bg-pink-100 ring-pink-300', score: 'bg-amber-100 ring-amber-300',
  repeat: 'bg-orange-100 ring-orange-300', until: 'bg-orange-100 ring-orange-300', if: 'bg-green-100 ring-green-300',
};

interface EditorProps {
  program: Block[];
  onChange: (p: Block[]) => void;
  allowed: BlockType[];
  activeBlock?: number | null;
  disabled?: boolean;
  maxBlocks?: number;
}

export function BlockEditor({ program, onChange, allowed, activeBlock, disabled, maxBlocks }: EditorProps) {
  const { x, t } = useI18n();
  const [target, setTarget] = useState<Path>([]);
  const safe = (p: Path): Path => {
    try {
      let list = program;
      for (const i of p) {
        if (!list[i] || !isContainer(list[i].t)) return [];
        list = list[i].children ?? [];
      }
      return p;
    } catch { return []; }
  };
  const tgt = safe(target);
  const add = (type: BlockType, path: Path = tgt) => {
    if (disabled) return;
    onChange(updateList(program, safe(path), (l) => [...l, makeBlock(type)]));
  };
  const counter = { n: 0 };
  const total = (function count(p: Block[]): number { return p.reduce((s, b) => s + 1 + count(b.children ?? []), 0); })(program);

  const onDrop = (e: DragEvent, path: Path) => {
    e.preventDefault();
    e.stopPropagation();
    const d = e.dataTransfer.getData('text/plain');
    if (d.startsWith('block:')) add(d.slice(6) as BlockType, path);
  };

  const renderList = (list: Block[], path: Path, depth: number) => (
    <ul className={`space-y-1.5 ${depth ? 'ml-2 border-l-4 border-black/10 pl-2' : ''}`}>
      {list.map((b, i) => {
        const n = ++counter.n;
        const p = [...path, i];
        const swap = (d: -1 | 1) => onChange(updateList(program, path, (l) => { const c = [...l]; const j = i + d; if (j < 0 || j >= c.length) return l; [c[i], c[j]] = [c[j], c[i]]; return c; }));
        const del = () => { onChange(updateList(program, path, (l) => l.filter((_, k) => k !== i))); setTarget([]); };
        const set = (patch: Partial<Block>) => onChange(updateList(program, path, (l) => l.map((q, k) => (k === i ? { ...q, ...patch } : q))));
        const container = isContainer(b.t);
        const active = activeBlock === n;
        const isTarget = container && tgt.length === p.length && tgt.every((v, k) => v === p[k]);
        return (
          <li key={i} className={`rounded-xl p-2 ring-2 ${COLOR[b.t]} ${active ? 'outline-4 outline-yellow-400 outline' : ''}`}
            onDragOver={container ? (e) => e.preventDefault() : undefined} onDrop={container ? (e) => onDrop(e, p) : undefined}>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white/80 text-[11px] font-bold" aria-label={`#${n}`}>{n}</span>
              <span aria-hidden className="text-lg">{ICON[b.t]}</span>
              <span className="font-semibold">{t(blockLabel(b.t))}</span>
              {b.t === 'repeat' && <Stepper value={b.n ?? 2} min={1} max={20} onChange={(v) => set({ n: v })} disabled={disabled} suffix={x('বার', 'times')} />}
              {b.t === 'score' && <Stepper value={b.n ?? 1} min={1} max={10} onChange={(v) => set({ n: v })} disabled={disabled} />}
              {b.t === 'if' && (
                <select aria-label={x('শর্ত', 'Condition')} disabled={disabled} value={b.cond ?? 'clear'} onChange={(e) => set({ cond: e.target.value as Block['cond'] })} className="rounded-lg border-2 border-white bg-white/90 px-2 py-1 text-sm">
                  <option value="clear">{x('সামনে পথ খোলা', 'path ahead is clear')}</option>
                  <option value="wall">{x('সামনে দেয়াল', 'wall ahead')}</option>
                  <option value="star">{x('সামনে তারা', 'star ahead')}</option>
                </select>
              )}
              {(b.t === 'say' || b.t === 'sound' || b.t === 'bg') && (
                <input aria-label={blockLabel(b.t).en} disabled={disabled} value={b.text ?? ''} maxLength={20} onChange={(e) => set({ text: e.target.value })} className="w-28 rounded-lg border-2 border-white bg-white/90 px-2 py-1 text-sm" />
              )}
              {!disabled && (
                <span className="ml-auto flex gap-1">
                  <IconBtn label={x('উপরে', 'Up')} onClick={() => swap(-1)} disabled={i === 0}><ArrowUp size={14} /></IconBtn>
                  <IconBtn label={x('নিচে', 'Down')} onClick={() => swap(1)} disabled={i === list.length - 1}><ArrowDown size={14} /></IconBtn>
                  <IconBtn label={x('মুছো', 'Delete')} onClick={del}><Trash2 size={14} /></IconBtn>
                </span>
              )}
            </div>
            {container && (
              <div className="mt-1.5">
                {renderList(b.children ?? [], p, depth + 1)}
                {!disabled && (
                  <button type="button" onClick={() => setTarget(p)} aria-pressed={isTarget} className={`mt-1 w-full rounded-lg border-2 border-dashed px-2 py-1.5 text-xs font-semibold min-h-9 ${isTarget ? 'border-indigo-600 bg-white text-indigo-800' : 'border-black/20 text-black/60 hover:bg-white/60'}`}>
                    {isTarget ? x('✓ এখানে block যোগ হবে', '✓ blocks are added here') : x('+ এর ভেতরে block যোগ করো', '+ add blocks inside this')}
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div>
      {!disabled && (
        <div className="mb-2" role="group" aria-label={x('Block বাছো', 'Block palette')}>
          <p className="mb-1 text-xs font-semibold text-indigo-900/70">{x('block ছুঁয়ে যোগ করো (বা টেনে নামাও)', 'Tap a block to add it (or drag it in)')}{tgt.length > 0 ? ` · ${x('ভেতরে যোগ হচ্ছে', 'adding inside')}` : ''}</p>
          <div className="flex flex-wrap gap-1.5">
            {allowed.map((bt) => (
              <button key={bt} type="button" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', `block:${bt}`)} onClick={() => add(bt)}
                disabled={!!maxBlocks && total >= maxBlocks + 20}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-semibold ring-2 min-h-11 hover:brightness-95 ${COLOR[bt]}`}>
                <span aria-hidden>{ICON[bt]}</span>{t(blockLabel(bt))}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="min-h-24 rounded-2xl bg-white p-2 ring-2 ring-indigo-100" onDragOver={(e) => e.preventDefault()} onDrop={(e) => onDrop(e, [])} aria-label={x('তোমার প্রোগ্রাম', 'Your program')}>
        {program.length === 0 ? (
          <p className="p-4 text-center text-sm text-indigo-900/60">{x('এখানে block জমা হবে। উপর থেকে block ছুঁয়ে বেছে নাও।', 'Your blocks will appear here. Tap a block above to start.')}</p>
        ) : renderList(program, [], 0)}
        {!disabled && tgt.length > 0 && <button type="button" onClick={() => setTarget([])} className="mt-2 text-xs font-semibold text-indigo-700 underline min-h-9">{x('মূল তালিকায় ফিরে যাও', 'Add to the main list again')}</button>}
      </div>
      <p className="mt-1 text-xs text-indigo-900/70">{x('মোট block', 'Blocks used')}: {total}{maxBlocks ? ` / ${maxBlocks}` : ''}</p>
    </div>
  );
}

function IconBtn({ children, label, onClick, disabled }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid h-8 w-8 place-items-center rounded-lg bg-white/80 text-indigo-900 hover:bg-white disabled:opacity-30">{children}</button>;
}

function Stepper({ value, min, max, onChange, disabled, suffix }: { value: number; min: number; max: number; onChange: (v: number) => void; disabled?: boolean; suffix?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-1">
      <button type="button" aria-label="−" disabled={disabled || value <= min} onClick={() => onChange(value - 1)} className="grid h-8 w-8 place-items-center disabled:opacity-30"><Minus size={14} /></button>
      <b className="min-w-5 text-center">{value}</b>
      <button type="button" aria-label="+" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} className="grid h-8 w-8 place-items-center disabled:opacity-30"><Plus size={14} /></button>
      {suffix && <span className="pr-1 text-sm">{suffix}</span>}
    </span>
  );
}

