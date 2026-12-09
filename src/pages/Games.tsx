import { useMemo, useState } from 'react';
import { ArrowRight, Bug, Calendar, CalendarDays, Cpu, Dices, Map as MapIcon, Puzzle, Brain, Binary, Shuffle } from 'lucide-react';
import type { Activity, ActivityKind } from '@/types';
import { ACTIVITIES, dailyChallenge, weeklyChallenge } from '@/curriculum';
import { ActivityRunner } from '@/components/activities/ActivityRunner';
import { MazeRunner } from '@/components/blocks/MazeRunner';
import { Button, Card, Note, PageTitle, Pill } from '@/components/common/ui';
import { generateMaze } from '@/engines/block-coding/engine';
import { dayKey, weekKey } from '@/engines/progress/state';
import { useI18n } from '@/hooks/useI18n';
import { actions, useAll } from '@/store/progress';

type Mode = 'today' | 'maze' | 'bug' | 'binary' | 'ai' | 'rules' | 'logic';
const MODES: { id: Mode; icon: typeof Bug; label: [string, string] }[] = [
  { id: 'today', icon: Calendar, label: ['আজকের challenge', 'Today'] },
  { id: 'maze', icon: MapIcon, label: ['Maze Master', 'Maze Master'] },
  { id: 'bug', icon: Bug, label: ['Debug Detective', 'Debug Detective'] },
  { id: 'binary', icon: Binary, label: ['Binary', 'Binary'] },
  { id: 'ai', icon: Brain, label: ['AI Trainer', 'AI Trainer'] },
  { id: 'rules', icon: Cpu, label: ['Robot Rules', 'Robot Rules'] },
  { id: 'logic', icon: Puzzle, label: ['Logic Puzzles', 'Logic Puzzles'] },
];

export default function GamesPage() {
  const { x } = useI18n();
  const p = useAll();
  const [mode, setMode] = useState<Mode>('today');
  return (
    <div>
      <PageTitle emoji="🎮" title={x('Game ও Challenge কেন্দ্র', 'Games & challenges')} subtitle={x('এখানে সময়ের চাপ নেই, কারও সাথে র‍্যাঙ্কিংও নেই। ভুল করো, আবার চেষ্টা করো, নিজের সাথে নিজে এগোও।', 'No timers and no public rankings here. Make mistakes, try again, and beat your own best.')} />
      <div role="tablist" aria-label="Games" className="mb-4 flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button key={m.id} role="tab" type="button" aria-selected={mode === m.id} onClick={() => setMode(m.id)} className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-bold min-h-11 ${mode === m.id ? 'bg-indigo-700 text-white' : 'bg-white text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-50'}`}>
            <m.icon size={16} aria-hidden /> {x(...m.label)}
          </button>
        ))}
      </div>
      {mode === 'today' && <Today />}
      {mode === 'maze' && <MazeMaster />}
      {mode === 'bug' && <Pool title={x('Debugging Detective', 'Debugging Detective')} intro={x('কোড/লাইন পড়ে bug-টি খুঁজে বের করো।', 'Read the code and find the line with the bug.')} kinds={['bug']} />}
      {mode === 'binary' && <Pool title={x('Binary Challenge', 'Binary challenge')} intro={x('Bit উল্টে সংখ্যা বানাও।', 'Flip bits to build numbers.')} kinds={['binary']} />}
      {mode === 'ai' && <Pool title={x('AI Trainer', 'AI trainer')} intro={x('উদাহরণ দিয়ে একটি ছোট simulation AI-কে শেখাও।', 'Teach a tiny simulated AI with examples.')} kinds={['classify']} note={x('এটি একটি simulation — আসল AI অনেক বড়, কিন্তু মূল ধারণা একই: উদাহরণ থেকে শেখা।', 'This is a simulation — real AI is far bigger, but the core idea is the same: learning from examples.')} />}
      {mode === 'rules' && <Pool title={x('Robot Rules', 'Robot rules')} intro={x('নিয়ম বানাও যাতে robot/সিস্টেম সব পরিস্থিতিতে ঠিক কাজ করে।', 'Write rules so the robot or system behaves right in every situation.')} kinds={['rules']} />}
      {mode === 'logic' && <Pool title={x('Logic Puzzles', 'Logic puzzles')} intro={x('ক্রম, মেলানো ও সাজানোর ধাঁধা।', 'Sequencing, matching and sorting puzzles.')} kinds={['sequence', 'match', 'sort', 'predict', 'trace']} />}
      <p className="mt-6 text-center text-xs text-indigo-900/70">{x(`এ পর্যন্ত ${Object.values(p.activities).filter((a) => a.solved).length}টি activity সমাধান করেছ।`, `You have solved ${Object.values(p.activities).filter((a) => a.solved).length} activities so far.`)}</p>
    </div>
  );
}

function Today() {
  const { x } = useI18n();
  const p = useAll();
  const track = p.trackId ?? undefined;
  const dk = dayKey();
  const wk = weekKey();
  const daily = useMemo(() => dailyChallenge(dk, track), [dk, track]);
  const weekly = useMemo(() => weeklyChallenge(wk, track), [wk, track]);
  const [wSolved, setWSolved] = useState<Record<string, boolean>>({});
  const wDone = !!p.weekly[wk];
  function solvedWeekly(id: string) {
    const next = { ...wSolved, [id]: true };
    setWSolved(next);
    if (weekly.every((a) => next[a.id])) actions.markWeekly(wk);
  }
  return (
    <div className="space-y-6">
      {!track && <Note>{x('Dashboard-এ নিজের track বেছে নিলে challenge তোমার স্তরের হবে। এখন সব track থেকে দেখানো হচ্ছে।', 'Pick your track on the Dashboard to get challenges at your level. For now they come from every track.')}</Note>}
      <section aria-labelledby="dch">
        <h2 id="dch" className="mb-2 flex items-center gap-2 text-xl font-extrabold"><Calendar aria-hidden /> {x('আজকের challenge', 'Today’s challenge')} {p.daily[dk] && <Pill tone="green">✅ {x('শেষ', 'Done')}</Pill>}</h2>
        {daily ? <ActivityRunner activity={daily} practice onSolved={() => actions.markDaily(dk)} /> : <Card>{x('এখনো কোনো challenge নেই।', 'No challenge yet.')}</Card>}
        <p className="mt-1 text-xs text-indigo-900/70">{x('একই দিনে সবার জন্য একই challenge। আগামীকাল নতুন।', 'The same challenge all day; a new one tomorrow.')}</p>
      </section>
      <section aria-labelledby="wch">
        <h2 id="wch" className="mb-2 flex items-center gap-2 text-xl font-extrabold"><CalendarDays aria-hidden /> {x('সাপ্তাহিক challenge', 'Weekly challenge')} <Pill tone="gray">{weekly.length} {x('টি কাজ', 'tasks')}</Pill> {wDone && <Pill tone="green">✅ {x('শেষ', 'Done')}</Pill>}</h2>
        <p className="mb-2 text-sm">{x('তিনটি কাজ শেষ করলে বোনাস XP। যেকোনো ক্রমে করতে পারো।', 'Finish all three for bonus XP, in any order.')}</p>
        <div className="space-y-4">
          {weekly.map((a, i) => (
            <div key={a.id}>
              <p className="mb-1 text-sm font-bold">{i + 1}/{weekly.length} {wSolved[a.id] && '✅'}</p>
              <ActivityRunner activity={a} practice onSolved={() => solvedWeekly(a.id)} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const SIZES = [3, 4, 5];
function MazeMaster() {
  const { x } = useI18n();
  const p = useAll();
  const tier = p.practice.tier;
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 9000) + 100);
  const [won, setWon] = useState(0);
  const size = SIZES[tier];
  const grid = useMemo(() => generateMaze(size, seed), [size, seed]);
  const tierName = [x('সহজ', 'Easy'), x('মাঝারি', 'Medium'), x('কঠিন', 'Hard')][tier];
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-extrabold">{x('Maze Master', 'Maze Master')}</h2>
        <Pill tone={tier === 0 ? 'green' : tier === 1 ? 'orange' : 'red'}>{tierName} · {size}×{size}</Pill>
        <Pill tone="gray">{x('জিতেছ', 'Solved')}: {won}</Pill>
      </div>
      <p className="mb-3 text-sm">{x('টানা ৩টি ইঙ্গিত ছাড়া সমাধান করলে maze কঠিন হবে; বারবার আটকে গেলে সহজ হবে — নিজে নিজে ঠিক হয়ে যায়।', 'Solve three in a row without help and the mazes get harder; get stuck repeatedly and they get easier — it adapts by itself.')}</p>
      <MazeRunner
        grid={grid}
        startDir="E"
        allowed={tier === 0 ? ['fwd', 'left', 'right'] : ['fwd', 'left', 'right', 'repeat']}
        resetKey={`${size}-${seed}`}
        onFinish={(r) => {
          actions.recordActivity('gen-maze', { solved: r.success, reviewed: false, attempts: 1, hints: 0 }, { practice: true });
          if (r.success) setWon((n) => n + 1);
        }}
      />
      <div className="mt-3"><Button tone="sun" onClick={() => setSeed((s) => s + 1)}><Shuffle size={16} /> {x('নতুন maze', 'New maze')}</Button></div>
    </Card>
  );
}

function Pool({ title, intro, kinds, note }: { title: string; intro: string; kinds: ActivityKind[]; note?: string }) {
  const { x } = useI18n();
  const tier = useAll().practice.tier;
  const pool = useMemo<Activity[]>(() => {
    const all = ACTIVITIES.filter((a) => kinds.includes(a.kind));
    const want = (['easy', 'medium', 'advanced'] as const)[tier];
    const near = all.filter((a) => a.difficulty === want);
    return near.length >= 3 ? near : all;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kinds.join(','), tier]);
  const [i, setI] = useState(() => Math.floor(Math.random() * Math.max(1, pool.length)));
  const a = pool[i % Math.max(1, pool.length)];
  if (!a) return <Card>{x('এখানে এখনো কিছু নেই।', 'Nothing here yet.')}</Card>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-extrabold"><Dices className="mr-1 inline" aria-hidden />{title}</h2><Pill tone="gray">{pool.length} {x('টি আছে', 'available')}</Pill></div>
      <p className="text-sm">{intro}</p>
      {note && <Note tone="amber">{note}</Note>}
      <ActivityRunner activity={a} practice />
      <Button tone="sun" onClick={() => setI(i + 1)}>{x('পরেরটি', 'Next one')} <ArrowRight size={16} /></Button>
    </div>
  );
}
