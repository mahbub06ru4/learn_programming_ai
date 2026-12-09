import { useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Code2, Cpu, Database, Globe, Puzzle, Save, Shuffle, ArrowRight, RotateCcw } from 'lucide-react';
import type { Block, SavedProject } from '@/types';
import { PROJECTS, projectById } from '@/curriculum';
import { Button, Card, Note, PageTitle } from '@/components/common/ui';
import { MazeRunner } from '@/components/blocks/MazeRunner';
import { PythonLab, SqlLab, WebLab, type WebCode } from '@/components/playground/labs';
import { generateMaze, solveMaze } from '@/engines/block-coding/engine';
import { DEFAULT_WEB } from '@/engines/web-playground/engine';
import type { DatasetId } from '@/engines/sql/engine';
import { useI18n } from '@/hooks/useI18n';
import { actions, useProgress } from '@/store/progress';

type Tab = 'blocks' | 'python' | 'web' | 'algo' | 'sql';
const TABS: { id: Tab; icon: typeof Code2; label: [string, string] }[] = [
  { id: 'blocks', icon: Puzzle, label: ['Block coding', 'Block coding'] },
  { id: 'python', icon: Code2, label: ['Python', 'Python'] },
  { id: 'web', icon: Globe, label: ['HTML / CSS / JS', 'HTML / CSS / JS'] },
  { id: 'algo', icon: Cpu, label: ['Algorithm', 'Algorithms'] },
  { id: 'sql', icon: Database, label: ['SQL', 'SQL'] },
];

const PY_EXAMPLES: { id: string; label: [string, string]; code: string; inputs?: string }[] = [
  { id: 'hello', label: ['Hello', 'Hello'], code: 'name = input("Your name: ")\nprint("Hello,", name, "!")\n', inputs: 'Rafi' },
  { id: 'loop', label: ['Loop', 'Loop'], code: 'for i in range(1, 6):\n    print(i, "x 3 =", i * 3)\n' },
  { id: 'list', label: ['List', 'List'], code: 'marks = [72, 88, 95, 60]\nprint("Highest:", max(marks))\nprint("Average:", sum(marks) / len(marks))\n' },
  { id: 'func', label: ['Function', 'Function'], code: 'def square(n):\n    return n * n\n\nfor k in range(1, 6):\n    print(k, square(k))\n' },
];

type Data = SavedProject['data'];

export default function PlaygroundPage() {
  const loc = useLocation();
  return <PlaygroundInner key={loc.search} />;
}

function PlaygroundInner() {
  const { x } = useI18n();
  const [sp] = useSearchParams();
  const saved = useProgress((p) => p.saved);
  const openSaved = sp.get('saved') ? saved.find((s) => s.id === sp.get('saved')) : undefined;
  const openProject = sp.get('project') ? projectById(sp.get('project')!) : undefined;
  const init = openSaved ? { env: openSaved.env, data: openSaved.data, title: openSaved.title, id: openSaved.id, pid: openSaved.projectId } : openProject ? { env: openProject.env === 'sim' ? 'blocks' : openProject.env, data: openProject.starter as Data, title: openProject.title.en, id: undefined, pid: openProject.id } : undefined;
  const firstTab = (sp.get('tab') as Tab) || (init ? (init.env === 'blocks' ? 'blocks' : init.env === 'web' ? 'web' : init.env === 'python' ? 'python' : 'sql') : 'blocks');
  const [tab, setTab] = useState<Tab>(TABS.some((t) => t.id === firstTab) ? firstTab : 'blocks');
  const [title, setTitle] = useState(init?.title ?? '');
  const [saveId, setSaveId] = useState<string | undefined>(init?.id);
  const [msg, setMsg] = useState('');

  // current content of every lab (kept here so tabs keep their work and Save can read it)
  const [py, setPy] = useState(init?.data.python ?? PY_EXAMPLES[0].code);
  const [pyIn, setPyIn] = useState(PY_EXAMPLES[0].inputs ?? '');
  const [web, setWeb] = useState<WebCode>({ html: init?.data.html ?? DEFAULT_WEB.html, css: init?.data.css ?? DEFAULT_WEB.css, js: init?.data.js ?? DEFAULT_WEB.js });
  const [sql, setSql] = useState(init?.data.sql ?? 'SELECT * FROM students WHERE marks > 80 ORDER BY marks DESC;');
  const [ds, setDs] = useState<DatasetId>('school');
  const [grid, setGrid] = useState<string[]>(init?.data.grid ?? generateMaze(4, 11));
  const [seed, setSeed] = useState(11);
  const [size, setSize] = useState(4);
  const [blocks] = useState<Block[]>(init?.data.blocks ?? []);

  function save(env: 'blocks' | 'python' | 'web' | 'sql', data: Data) {
    const id = saveId ?? `sv-${Date.now().toString(36)}`;
    const name = title.trim() || x('আমার project', 'My project');
    const rec: SavedProject = { id, title: name.slice(0, 60), env, projectId: init?.pid, data, updatedAt: Date.now() };
    actions.saveProject(rec);
    setSaveId(id);
    setTitle(name);
    setMsg(x('সংরক্ষিত হয়েছে ✅ (শুধু এই ডিভাইসে)', 'Saved ✅ (on this device only)'));
  }

  const saveBar = (env: 'blocks' | 'python' | 'web' | 'sql', data: Data) => (
    <div className="mt-4 flex flex-wrap items-end gap-2 rounded-xl bg-indigo-50 p-3 ring-1 ring-indigo-100">
      <label className="min-w-48 flex-1 text-sm font-semibold">{x('Project-এর নাম', 'Project name')}
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder={x('যেমন: আমার প্রথম game', 'e.g. My first game')} className="mt-1 w-full rounded-lg border-2 border-indigo-200 px-3 py-2 min-h-11" />
      </label>
      <Button tone="leaf" onClick={() => save(env, data)}><Save size={16} /> {x('সংরক্ষণ', 'Save')}</Button>
      {msg && <span role="status" className="text-sm font-semibold text-green-800">{msg}</span>}
    </div>
  );

  const newMaze = () => { const s = seed + 1; setSeed(s); setGrid(generateMaze(size, s)); };

  return (
    <div>
      <PageTitle emoji="🧪" title={x('Playground', 'Playground')} subtitle={x('নিজের মতো করে পরীক্ষা করো। সবকিছু তোমার browser-এই চলে; project সংরক্ষণ করলে শুধু এই ডিভাইসে থাকে।', 'Experiment freely. Everything runs in your browser; saved projects stay on this device only.')} />
      {openProject && <div className="mb-3"><Note tone="green">📌 {x('Project', 'Project')}: <b>{openProject.title.en}</b> — {x(openProject.brief.bn, openProject.brief.en)}</Note></div>}
      <div role="tablist" aria-label="Playground" className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tb) => (
          <button key={tb.id} role="tab" type="button" aria-selected={tab === tb.id} onClick={() => { setTab(tb.id); setMsg(''); }} className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-bold min-h-11 ${tab === tb.id ? 'bg-indigo-700 text-white' : 'bg-white text-indigo-900 ring-1 ring-indigo-200 hover:bg-indigo-50'}`}>
            <tb.icon size={16} aria-hidden /> {x(...tb.label)}
          </button>
        ))}
      </div>

      {tab === 'blocks' && (
        <Card>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label className="text-sm font-semibold">{x('Maze-এর আকার', 'Maze size')}
              <select value={size} onChange={(e) => { const n = +e.target.value; setSize(n); setGrid(generateMaze(n, seed)); }} className="ml-2 rounded-lg border-2 border-indigo-200 px-2 py-1.5 min-h-10">
                {[3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} × {n}</option>)}
              </select>
            </label>
            <Button tone="ghost" onClick={newMaze}><Shuffle size={16} /> {x('নতুন maze', 'New maze')}</Button>
          </div>
          <MazeRunner grid={grid} startDir="E" allowed={['fwd', 'left', 'right', 'repeat', 'until', 'if']} starter={blocks} resetKey={`${size}-${seed}-${grid.join('')}`} />
          <p className="mt-3 text-sm text-indigo-900/80">{x('লক্ষ্য: robot-কে 🏁-এ পৌঁছে দাও। repeat ব্যবহার করলে program ছোট হয়।', 'Goal: take the robot to 🏁. Using repeat makes your program shorter.')}</p>
          {saveBar("blocks", { grid })}
          <p className="mt-1 text-xs text-indigo-900/70">{x('Block program সংরক্ষণ শুধু maze-টি রাখে; পূর্ণ program শিগগিরই।', 'Saving keeps the maze only; saving the block program itself is coming soon.')}</p>
        </Card>
      )}

      {tab === 'python' && (
        <Card>
          <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="examples">
            <span className="text-sm font-semibold">{x('উদাহরণ', 'Examples')}:</span>
            {PY_EXAMPLES.map((e) => <button key={e.id} type="button" onClick={() => { setPy(e.code); setPyIn(e.inputs ?? ''); }} className="rounded-lg bg-indigo-100 px-3 py-1.5 text-sm font-bold text-indigo-900 min-h-9 hover:bg-indigo-200">{x(...e.label)}</button>)}
          </div>
          <PythonLab code={py} onCode={setPy} inputs={pyIn} onInputs={setPyIn} minHeight={220} />
          {saveBar("python", { python: py })}
        </Card>
      )}

      {tab === 'web' && (
        <Card>
          <WebLab code={web} onCode={setWeb} minHeight={200} />
          <div className="mt-3"><Button tone="ghost" onClick={() => setWeb({ ...DEFAULT_WEB })}><RotateCcw size={16} /> {x('শুরুর code', 'Reset to the starter')}</Button></div>
          {saveBar("web", { html: web.html, css: web.css, js: web.js })}
        </Card>
      )}

      {tab === 'algo' && <AlgoTools />}

      {tab === 'sql' && (
        <Card>
          <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="dataset">
            <span className="text-sm font-semibold">{x('ডেটা', 'Data')}:</span>
            {(['school', 'shop'] as const).map((d) => <button key={d} type="button" aria-pressed={ds === d} onClick={() => setDs(d)} className={`rounded-lg px-3 py-1.5 text-sm font-bold min-h-9 ${ds === d ? 'bg-indigo-700 text-white' : 'bg-indigo-100 text-indigo-900'}`}>{d === 'school' ? x('স্কুল (students)', 'School (students)') : x('দোকান (products)', 'Shop (products)')}</button>)}
          </div>
          <SqlLab dataset={ds} sql={sql} onSql={setSql} minHeight={120} />
          {saveBar("sql", { sql })}
        </Card>
      )}
      <p className="mt-3 text-xs text-indigo-900/70">{PROJECTS.length} {x('টি project ধারণা আছে — Projects পাতা দেখো।', 'project ideas are waiting on the Projects page.')}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Algorithm tools                                                     */
/* ------------------------------------------------------------------ */
function AlgoTools() {
  const { x } = useI18n();
  const [tool, setTool] = useState<'sort' | 'cond' | 'path'>('sort');
  return (
    <div className="space-y-3">
      <div role="group" aria-label="tool" className="flex flex-wrap gap-2">
        {([['sort', x('Bubble sort ধাপে ধাপে', 'Bubble sort step by step')], ['cond', x('Condition পরীক্ষক', 'Condition tester')], ['path', x('Maze-এর সবচেয়ে ছোট পথ', 'Shortest maze path')]] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(id)} className={`rounded-lg px-3 py-2 text-sm font-bold min-h-10 ${tool === id ? 'bg-indigo-700 text-white' : 'bg-white text-indigo-900 ring-1 ring-indigo-200'}`}>{label}</button>
        ))}
      </div>
      {tool === 'sort' && <SortStepper />}
      {tool === 'cond' && <CondTester />}
      {tool === 'path' && <PathTool />}
    </div>
  );
}

function SortStepper() {
  const { x } = useI18n();
  const [text, setText] = useState('5 2 9 1 7');
  const nums = useMemo(() => text.split(/[\s,]+/).filter(Boolean).map(Number).filter((n) => Number.isFinite(n)).slice(0, 10), [text]);
  const [arr, setArr] = useState<number[]>(nums);
  const [i, setI] = useState(0);
  const [pass, setPass] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const [swappedPass, setSwappedPass] = useState(false);
  const [done, setDone] = useState(false);
  const [note, setNote] = useState('');
  function load() { setArr(nums); setI(0); setPass(0); setSwaps(0); setSwappedPass(false); setDone(false); setNote(''); }
  function step() {
    if (done || arr.length < 2) { setDone(true); return; }
    const a = [...arr];
    const lim = a.length - 1 - pass;
    if (i < lim) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        setArr(a); setSwaps(swaps + 1); setSwappedPass(true);
        setNote(x(`${a[i + 1]} > ${a[i]} ছিল, তাই বদলাবদলি।`, `${a[i + 1]} was bigger than ${a[i]}, so they swap.`));
      } else setNote(x(`${a[i]} ≤ ${a[i + 1]} — ঠিক আছে, বদলানো লাগবে না।`, `${a[i]} ≤ ${a[i + 1]} — already in order, no swap.`));
      setI(i + 1);
    } else if (!swappedPass || lim <= 1) {
      setDone(true); setNote(x('সাজানো শেষ! ✅', 'Sorted! ✅'));
    } else { setPass(pass + 1); setI(0); setSwappedPass(false); setNote(x('নতুন round শুরু।', 'Starting the next pass.')); }
  }
  const lim = arr.length - 1 - pass;
  return (
    <Card>
      <label className="block text-sm font-semibold">{x('সংখ্যাগুলো (সর্বোচ্চ ১০টি, space দিয়ে আলাদা)', 'Numbers (max 10, separated by spaces)')}
        <input value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-lg border-2 border-indigo-200 px-3 py-2 font-mono min-h-11" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2" aria-live="polite" aria-label="array">
        {arr.map((n, k) => {
          const hot = !done && (k === i || k === i + 1) && i < lim;
          const fixed = done || k > lim;
          return <span key={k} className={`grid h-14 w-14 place-items-center rounded-xl text-lg font-extrabold ring-2 ${hot ? 'bg-orange-100 ring-orange-400' : fixed ? 'bg-green-100 ring-green-300' : 'bg-white ring-indigo-200'}`}>{n}</span>;
        })}
      </div>
      <p className="mt-2 min-h-6 text-sm font-semibold" role="status">{note}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button onClick={step} disabled={done}>{x('পরের ধাপ', 'Next step')} <ArrowRight size={16} /></Button>
        <Button tone="ghost" onClick={load}><RotateCcw size={16} /> {x('নতুন করে', 'Load / restart')}</Button>
        <span className="text-sm">{x('বদলাবদলি', 'Swaps')}: <b>{swaps}</b> · {x('round', 'Pass')}: <b>{pass + 1}</b></span>
      </div>
      <p className="mt-2 text-xs text-indigo-900/70">{x('কমলা = এখন তুলনা হচ্ছে, সবুজ = জায়গায় বসে গেছে।', 'Orange = being compared, green = in its final place.')}</p>
    </Card>
  );
}

const CONDS: { id: string; label: string; f: (a: number, b: number) => boolean }[] = [
  { id: 'c1', label: 'a > 10 and b < 5', f: (a, b) => a > 10 && b < 5 },
  { id: 'c2', label: 'a > 10 or b < 5', f: (a, b) => a > 10 || b < 5 },
  { id: 'c3', label: 'not (a == b)', f: (a, b) => !(a === b) },
  { id: 'c4', label: 'a % 2 == 0 and b % 2 == 0', f: (a, b) => a % 2 === 0 && b % 2 === 0 },
  { id: 'c5', label: '(a + b) >= 20', f: (a, b) => a + b >= 20 },
];

function CondTester() {
  const { x } = useI18n();
  const [a, setA] = useState(12);
  const [b, setB] = useState(3);
  const [c, setC] = useState(CONDS[0]);
  const ok = c.f(a, b);
  return (
    <Card>
      <p className="mb-2 text-sm">{x('a ও b-এর মান বদলাও, দেখো condition True না False।', 'Change a and b and watch whether the condition is True or False.')}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">a = {a}<input type="range" min={0} max={30} value={a} onChange={(e) => setA(+e.target.value)} className="block w-full min-h-8" /></label>
        <label className="text-sm font-semibold">b = {b}<input type="range" min={0} max={30} value={b} onChange={(e) => setB(+e.target.value)} className="block w-full min-h-8" /></label>
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="conditions">
        {CONDS.map((k) => <button key={k.id} type="button" aria-pressed={c.id === k.id} onClick={() => setC(k)} className={`rounded-lg px-3 py-1.5 font-mono text-sm min-h-9 ${c.id === k.id ? 'bg-indigo-700 text-white' : 'bg-indigo-100 text-indigo-900'}`}>{k.label}</button>)}
      </div>
      <p role="status" className={`mt-3 rounded-xl p-3 text-lg font-extrabold ${ok ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'}`}><code className="font-mono">{c.label}</code> → {ok ? 'True ✅' : 'False ❌'}</p>
    </Card>
  );
}

function PathTool() {
  const { x } = useI18n();
  const [seed, setSeed] = useState(5);
  const grid = useMemo(() => generateMaze(4, seed), [seed]);
  const sol = useMemo(() => solveMaze(grid, 'E'), [grid]);
  return (
    <Card>
      <p className="mb-2 text-sm">{x('কম্পিউটার BFS (breadth-first search) দিয়ে সবচেয়ে ছোট পথ খুঁজে block program বানিয়েছে। “চালাও” চাপলে দেখবে।', 'The computer found the shortest path with BFS (breadth-first search) and turned it into a block program. Press Run to watch.')}</p>
      <MazeRunner grid={grid} startDir="E" allowed={['fwd', 'left', 'right']} forced={sol ?? []} resetKey={seed} />
      <div className="mt-3 flex items-center gap-3"><Button tone="ghost" onClick={() => setSeed(seed + 1)}><Shuffle size={16} /> {x('আরেকটি maze', 'Another maze')}</Button><span className="text-sm">{sol?.length ?? 0} {x('টি block', 'blocks')}</span></div>
    </Card>
  );
}
