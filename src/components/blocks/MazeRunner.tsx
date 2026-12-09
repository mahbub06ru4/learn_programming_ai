import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import type { Block, BlockType } from '@/types';
import { runProgram, type Dir, type RunResult } from '@/engines/block-coding/engine';
import { useI18n } from '@/hooks/useI18n';
import { Button } from '@/components/common/ui';
import { BlockEditor, MazeBoard } from './blocks';

export interface RunnerProps {
  grid: string[];
  startDir: Dir;
  allowed: BlockType[];
  maxBlocks?: number;
  mustUse?: BlockType;
  collectAll?: boolean;
  character?: string;
  starter?: Block[];
  /** when set, the program area shows (and runs) this program read-only — used for "show solution" */
  forced?: Block[];
  locked?: boolean;
  onFinish?: (r: RunResult) => void;
  /** change this to reset the editor (e.g. new maze) */
  resetKey?: string | number;
}

/** Board + block editor + run controls. Deterministic engine, animated one step at a time. */
export function MazeRunner(p: RunnerProps) {
  const { x, t } = useI18n();
  const [program, setProgram] = useState<Block[]>(p.starter ?? []);
  const [result, setResult] = useState<RunResult | null>(null);
  const [frame, setFrame] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const resultRef = useRef<RunResult | null>(null);
  const onFinish = useRef(p.onFinish);
  onFinish.current = p.onFinish;

  useEffect(() => { reset(); setProgram(p.starter ?? []); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [p.resetKey]);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  function stopTimer() { if (timer.current) { clearInterval(timer.current); timer.current = null; } }
  function reset() { stopTimer(); setPlaying(false); setFrame(-1); setResult(null); resultRef.current = null; }

  const shown = p.forced ?? program;
  function run() {
    stopTimer();
    const r = runProgram(shown, { grid: p.grid, startDir: p.startDir, maxBlocks: p.maxBlocks, mustUse: p.mustUse, collectAll: p.collectAll });
    setResult(r);
    resultRef.current = r;
    setFrame(0);
    setPlaying(true);
    let f = 0;
    const ms = slow ? 700 : 320;
    timer.current = setInterval(() => {
      f++;
      if (f >= r.steps.length - 1) {
        stopTimer();
        setFrame(r.steps.length - 1);
        setPlaying(false);
        onFinish.current?.(r);
      } else setFrame(f);
    }, ms);
    if (r.steps.length <= 1) { stopTimer(); setPlaying(false); onFinish.current?.(r); }
  }

  const activeBlock = playing || (result && frame >= 0) ? result?.steps[Math.min(frame, (result?.steps.length ?? 1) - 1)]?.block ?? null : null;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <MazeBoard grid={p.grid} result={result} frame={frame} character={p.character} startDir={p.startDir} />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {!playing ? (
            <Button tone="leaf" onClick={run} disabled={p.locked && !p.forced}><Play size={16} /> {x('চালাও', 'Run')}</Button>
          ) : (
            <Button tone="danger" onClick={() => { reset(); }}><Square size={16} /> {x('থামাও', 'Stop')}</Button>
          )}
          <Button tone="ghost" onClick={reset}><RotateCcw size={16} /> {x('শুরুতে ফেরো', 'Reset robot')}</Button>
          <label className="flex items-center gap-1 text-sm font-semibold"><input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} className="h-5 w-5" /> {x('ধীরে', 'Slow')}</label>
        </div>
        {result && !playing && frame >= 0 && (
          <div role="status" className={`mt-3 rounded-xl p-3 text-sm font-semibold ring-1 ${result.success ? 'bg-green-50 text-green-900 ring-green-200' : 'bg-orange-50 text-orange-900 ring-orange-200'}`}>
            {t(result.message)}
            {result.score > 0 && <span className="ml-2">🏅 {x('স্কোর', 'Score')}: {result.score}</span>}
          </div>
        )}
      </div>
      <div>
        <BlockEditor program={shown} onChange={setProgram} allowed={p.allowed} activeBlock={activeBlock} disabled={!!p.forced || p.locked || playing} maxBlocks={p.maxBlocks} />
        {!p.forced && !p.locked && program.length > 0 && !playing && (
          <button type="button" onClick={() => { setProgram([]); reset(); }} className="mt-2 text-sm font-semibold text-red-700 underline min-h-9">{x('সব block মুছে ফেলো', 'Clear all blocks')}</button>
        )}
      </div>
    </div>
  );
}
