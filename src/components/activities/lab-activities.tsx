import { useMemo, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import type { ClassifyActivity, MazeActivity, PythonActivity, RuleActivity, SqlActivity, WebActivity } from '@/types';
import { useI18n } from '@/hooks/useI18n';
import { Button, Note } from '@/components/common/ui';
import { MazeRunner } from '@/components/blocks/MazeRunner';
import { PythonLab, SchemaView, SqlResult, WebLab, useSql } from '@/components/playground/labs';
import { CodeEditor } from '@/components/common/CodeEditor';
import { normOut, explainPythonError } from '@/engines/python/core';
import { runPython } from '@/engines/python/client';
import { allPass, runWebChecks } from '@/engines/web-playground/engine';
import { checkSql, runSql, type SqlOut } from '@/engines/sql/engine';
import { SETS, accuracy, type Labels } from '@/engines/ai/classifier';
import { SIMS, applyRule, evaluateRule, type Op } from '@/engines/sim/rules';
import type { Ctl } from './Shell';

/* ------------------------------ 7-11. maze ------------------------------ */
export function MazeBody({ a, ctl }: { a: MazeActivity; ctl: Ctl }) {
  const { x } = useI18n();
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-2 text-xs font-semibold">
        {a.maxBlocks && <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-900">{x(`সর্বোচ্চ ${a.maxBlocks}টি block`, `Max ${a.maxBlocks} blocks`)}</span>}
        {a.mustUse && <span className="rounded-full bg-purple-100 px-2.5 py-1 text-purple-900">{x('একটি Repeat/If লাগবে', 'Must use the required block')}</span>}
        {a.collectAll && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900">⭐ {x('সব তারা নাও', 'Collect every star')}</span>}
      </div>
      <MazeRunner
        grid={a.grid} startDir={a.startDir} allowed={a.allowed} maxBlocks={a.maxBlocks} mustUse={a.mustUse} collectAll={a.collectAll}
        character={a.character ?? (a.theme === 'scratch' ? '🐱' : '🤖')} starter={a.starter} resetKey={ctl.seed}
        forced={ctl.revealed ? a.solution : undefined} locked={ctl.solved}
        onFinish={(r) => { if (!ctl.locked) ctl.check(r.success, r.message); }}
      />
    </div>
  );
}

/* ------------------------------ 17/18. python ------------------------------ */
export function PythonBody({ a, ctl }: { a: PythonActivity; ctl: Ctl }) {
  const { x, t } = useI18n();
  const [code, setCode] = useState(a.starter);
  const [inputs, setInputs] = useState((a.tests[0]?.inputs ?? []).join('\n'));
  const [results, setResults] = useState<{ ok: boolean; label: string; expected: string; got: string; err?: string }[] | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = ctl.revealed ? a.solution : code;

  async function check() {
    setBusy(true);
    const miss = (a.mustContain ?? []).filter((m) => !code.includes(m));
    const rs: NonNullable<typeof results> = [];
    for (let i = 0; i < a.tests.length; i++) {
      const tc = a.tests[i];
      const r = await runPython(code, tc.inputs ?? [], 8000, false);
      const got = normOut(r.stdout);
      rs.push({ ok: r.ok && got === normOut(tc.expected), label: tc.label ? t(tc.label) : `${x('পরীক্ষা', 'Test')} ${i + 1}${tc.inputs?.length ? ` (input: ${tc.inputs.join(', ')})` : ''}`, expected: normOut(tc.expected), got: r.ok ? got : `${r.error ?? ''}`, err: r.ok ? undefined : t(explainPythonError(r.errorType, r.error)) });
    }
    setResults(rs);
    setBusy(false);
    if (miss.length) { ctl.check(false, { bn: `এই কাজে "${miss.join('", "')}" ব্যবহার করতে হবে।`, en: `This task needs you to use "${miss.join('", "')}".` }); return; }
    ctl.check(rs.every((r) => r.ok), rs.every((r) => r.ok) ? { bn: 'সব পরীক্ষা পাস! তোমার Python code সত্যিই কাজ করছে। 🐍🎉', en: 'All tests pass! Your Python code really works. 🐍🎉' } : undefined);
  }

  return (
    <div className="space-y-3">
      <PythonLab code={shown} onCode={setCode} inputs={inputs} onInputs={setInputs} starter={a.starter} readOnly={ctl.revealed} expected={a.expectedPreview} showInputs={/input\s*\(/.test(a.starter + a.solution)} />
      {!ctl.locked && <Button onClick={check} disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {x('আমার উত্তর পরীক্ষা করো', 'Check my answer')}</Button>}
      {results && (
        <ul className="space-y-2" aria-live="polite">
          {results.map((r, i) => (
            <li key={i} className={`rounded-xl p-2.5 text-sm ring-1 ${r.ok ? 'bg-green-50 ring-green-200' : 'bg-red-50 ring-red-200'}`}>
              <b>{r.ok ? '✅' : '❌'} {r.label}</b>
              {!r.ok && (
                <div className="mt-1 grid gap-1 sm:grid-cols-2">
                  <div><span className="font-semibold">{x('প্রত্যাশিত', 'Expected')}:</span><pre className="font-mono whitespace-pre-wrap">{r.expected}</pre></div>
                  <div><span className="font-semibold">{x('তোমার ফল', 'Your output')}:</span><pre className="font-mono whitespace-pre-wrap">{r.got || x('(কিছু নেই)', '(nothing)')}</pre></div>
                  {r.err && <p className="sm:col-span-2">💡 {r.err}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------ 19/20. web ------------------------------ */
export function WebBody({ a, ctl }: { a: WebActivity; ctl: Ctl }) {
  const { x, t } = useI18n();
  const [code, setCode] = useState({ html: a.html, css: a.css, js: a.js });
  const [res, setRes] = useState<ReturnType<typeof runWebChecks> | null>(null);
  const shown = ctl.revealed ? a.solution : code;
  // live checklist (read-only) so the student sees progress while typing — success is only registered on "Check"
  const live = useMemo(() => runWebChecks(a.checks, shown), [a.checks, shown]);
  return (
    <div className="space-y-3">
      <WebLab code={shown} onCode={setCode} editors={a.editors} readOnly={ctl.revealed} />
      <ul className="grid gap-1.5 sm:grid-cols-2" aria-label={x('কাজের তালিকা', 'Checklist')}>
        {live.map((r, i) => (
          <li key={i} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 ${r.pass ? 'bg-green-50 text-green-900 ring-green-200' : 'bg-white text-indigo-900 ring-indigo-100'}`}>{r.pass ? '✅' : '⬜'} {t(r.check.label)}</li>
        ))}
      </ul>
      {!ctl.locked && (
        <Button onClick={() => { const r = runWebChecks(a.checks, code); setRes(r); ctl.check(allPass(r), allPass(r) ? { bn: 'দারুণ! তোমার ওয়েবপেজ সব শর্ত পূরণ করেছে। 🌐🎉', en: 'Great! Your web page meets every requirement. 🌐🎉' } : { bn: `আরও ${r.filter((q) => !q.pass).length}টি কাজ বাকি — তালিকা দেখো।`, en: `${r.filter((q) => !q.pass).length} more item(s) to go — see the checklist.` }); }}><Check size={16} /> {x('আমার কাজ পরীক্ষা করো', 'Check my work')}</Button>
      )}
      {res && !ctl.solved && <Note tone="amber">{x('এই পরীক্ষা তোমার code পড়ে যাচাই করে (regex-ভিত্তিক) — তাই preview-তেও নিজের চোখে ফল দেখো।', 'This check reads your code (pattern-based), so also look at the preview with your own eyes.')}</Note>}
    </div>
  );
}

/* ------------------------------ 21/22. sql ------------------------------ */
export function SqlBody({ a, ctl }: { a: SqlActivity; ctl: Ctl }) {
  const { x } = useI18n();
  const [sql, setSql] = useState(a.starter);
  const st = useSql(a.dataset, ctl.seed);
  const [out, setOut] = useState<SqlOut | null>(null);
  const [exp, setExp] = useState<SqlOut | null>(null);
  const shown = ctl.revealed ? a.solution : sql;
  async function check() {
    const { loadSqlEngine } = await import('@/engines/sql/engine');
    const SQL = await loadSqlEngine();
    const r = checkSql(SQL, a.dataset, sql, a.solution, a.verify, a.ordered);
    setOut(r.student);
    setExp(r.pass ? null : r.expected);
    ctl.check(r.pass, r.pass ? { bn: 'দারুণ! তোমার SQL ঠিক ফল দিয়েছে। 🗃️🎉', en: 'Great! Your SQL gives the right result. 🗃️🎉' } : r.student.ok ? { bn: 'কোড চলেছে, কিন্তু ফল প্রত্যাশিত ফলের সাথে মেলেনি।', en: 'It ran, but the result is not what was asked for.' } : { bn: 'SQL-এ ভুল আছে — নিচের বার্তা দেখো।', en: 'There is an error in your SQL — see the message below.' });
  }
  return (
    <div className="space-y-3">
      <SchemaView dataset={a.dataset} />
      <CodeEditor value={shown} onChange={setSql} lang="sql" readOnly={ctl.revealed} minHeight={110} label="SQL" />
      <div className="flex flex-wrap gap-2">
        <Button tone="leaf" disabled={st.status !== 'ready'} onClick={() => st.db && setOut(runSql(st.db, shown))}>▶ {x('চালিয়ে দেখো', 'Try it')}</Button>
        {!ctl.locked && <Button onClick={check} disabled={st.status !== 'ready'}><Check size={16} /> {x('আমার উত্তর পরীক্ষা করো', 'Check my answer')}</Button>}
      </div>
      {st.status === 'loading' && <p className="text-sm"><Loader2 size={14} className="mr-1 inline animate-spin" />{x('SQL ইঞ্জিন লোড হচ্ছে…', 'Loading the SQL engine…')}</p>}
      <SqlResult out={out} />
      {exp && <div><p className="mb-1 text-sm font-semibold">{x('প্রত্যাশিত ফল', 'Expected result')}:</p><SqlResult out={exp} /></div>}
    </div>
  );
}

/* ------------------------------ 23. classify ------------------------------ */
export function ClassifyBody({ a, ctl }: { a: ClassifyActivity; ctl: Ctl }) {
  const { x, t } = useI18n();
  const set = SETS[a.set];
  const [labels, setLabels] = useState<Labels>({});
  const [res, setRes] = useState<ReturnType<typeof accuracy> | null>(null);
  const labelled = Object.values(labels).filter((v) => v !== undefined).length;
  const shownLabels: Labels = ctl.revealed ? Object.fromEntries(set.train.map((i) => [i.id, i.truth])) : labels;
  function test() {
    const r = accuracy(set, shownLabels);
    setRes(r);
    const pct = r.right / r.total;
    ctl.check(pct >= 0.8, pct >= 0.8
      ? { bn: `দারুণ! তোমার AI ${r.right}/${r.total}টি ঠিক বলেছে (${Math.round(pct * 100)}%)। 🤖🎉`, en: `Great! Your AI got ${r.right} of ${r.total} right (${Math.round(pct * 100)}%). 🤖🎉` }
      : { bn: `তোমার AI ${r.right}/${r.total}টি ঠিক বলেছে। আরও বা ভালো উদাহরণ দিয়ে শেখাও — label ঠিক আছে তো?`, en: `Your AI got ${r.right} of ${r.total}. Teach it with more or better examples — are the labels right?` });
  }
  return (
    <div className="space-y-3">
      <Note>{x('ধাপ ১: প্রতিটি উদাহরণে একটি label দাও (training)। ধাপ ২: “পরীক্ষা করো” চাপো — AI নতুন জিনিস চিনতে পারে কিনা দেখো। (এটি একটি খুব সরল খেলনা-AI: সবচেয়ে কাছের উদাহরণ খুঁজে মিলিয়ে বলে।)', 'Step 1: give each example a label (training). Step 2: press “Test” and see if the AI can recognise new things. (This is a very simple toy AI: it finds the closest example and copies its label.)')}</Note>
      <ul className="grid gap-2 sm:grid-cols-2">
        {set.train.map((it) => (
          <li key={it.id} className="rounded-xl bg-white p-2.5 ring-1 ring-indigo-100">
            <div className="flex items-center gap-2"><span className="text-3xl" aria-hidden>{it.emoji}</span><div><b>{t(it.name)}</b><p className="text-xs text-indigo-900/70">{set.features.map((f, k) => `${t(f)} ${it.f[k]}`).join(' · ')}</p></div></div>
            <div className="mt-2 flex gap-2" role="group" aria-label={t(it.name)}>
              {set.classes.map((c, ci) => (
                <button key={ci} type="button" disabled={ctl.locked} aria-pressed={shownLabels[it.id] === ci} onClick={() => { setRes(null); setLabels((l) => ({ ...l, [it.id]: ci as 0 | 1 })); }}
                  className={`flex-1 rounded-lg px-2 py-2 text-sm font-semibold ring-2 min-h-11 ${shownLabels[it.id] === ci ? 'bg-indigo-600 text-white ring-indigo-700' : 'bg-indigo-50 ring-indigo-100 hover:bg-indigo-100'}`}>{t(c)}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {!ctl.locked && <Button onClick={test} disabled={labelled < 2}><Check size={16} /> {x('পরীক্ষা করো', 'Test my AI')} ({labelled}/{set.train.length} {x('label', 'labelled')})</Button>}
      {res && (
        <div aria-live="polite">
          <p className="mb-1 font-bold">{x('নতুন জিনিসে ফল', 'Results on new items')}: {res.right}/{res.total}</p>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {res.rows.map((r) => (
              <li key={r.item.id} className={`rounded-lg p-2 text-sm ring-1 ${r.ok ? 'bg-green-50 ring-green-200' : 'bg-red-50 ring-red-200'}`}>
                <span className="text-xl">{r.item.emoji}</span> <b>{t(r.item.name)}</b> → {r.label === null ? x('কিছু জানে না', 'does not know') : t(set.classes[r.label])} {r.ok ? '✅' : `❌ (${x('আসলে', 'really')}: ${t(set.classes[r.item.truth])})`}
                {r.nearest && <span className="block text-xs text-indigo-900/70">{x('সবচেয়ে কাছের উদাহরণ', 'closest example')}: {r.nearest.emoji} {t(r.nearest.name)}</span>}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-indigo-900/80">💡 {x('ভুল label দিলে বা কম উদাহরণ দিলে AI ভুল করে — এটাই “training data”-র শক্তি ও সীমা।', 'Wrong labels or too few examples make the AI wrong — that is the power and the limit of training data.')}</p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ 24. rules ------------------------------ */
export function RulesBody({ a, ctl }: { a: RuleActivity; ctl: Ctl }) {
  const { x, t } = useI18n();
  const sim = SIMS[a.sim];
  const [op, setOp] = useState<Op>(sim.solution.op === '<' ? '>' : '<');
  const [val, setVal] = useState(Math.round((sim.min + sim.max) / 2));
  const [reading, setReading] = useState(Math.round((sim.min + sim.max) / 2));
  const [res, setRes] = useState<ReturnType<typeof evaluateRule> | null>(null);
  const rule = ctl.revealed ? sim.solution : { op, value: val };
  const on = applyRule(rule, reading);
  return (
    <div className="space-y-3">
      <Note>{t(sim.idea)}</Note>
      <div className="rounded-2xl bg-white p-3 ring-1 ring-indigo-100">
        <p className="mb-1 text-sm font-semibold">{t(sim.sensor)}: <b className="text-lg">{reading}{sim.unit}</b></p>
        <input type="range" min={sim.min} max={sim.max} step={sim.step} value={reading} onChange={(e) => setReading(Number(e.target.value))} className="w-full" aria-label={t(sim.sensor)} />
        <p className="mt-2 text-center text-3xl" aria-live="polite">{on ? sim.emoji[0] : sim.emoji[1]}<span className="ml-2 text-base font-bold">{on ? t(sim.actuator[0]) : t(sim.actuator[1])}</span></p>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-indigo-50 p-3 font-semibold">
        <span>IF {t(sim.sensor)}</span>
        <select value={rule.op} disabled={ctl.locked} onChange={(e) => { setOp(e.target.value as Op); setRes(null); }} aria-label="operator" className="rounded-lg border-2 border-indigo-200 bg-white px-2 py-2 text-lg min-h-11"><option value="<">{'<'} {x('এর চেয়ে কম', 'less than')}</option><option value=">">{'>'} {x('এর চেয়ে বেশি', 'greater than')}</option></select>
        <input type="number" min={sim.min} max={sim.max} step={sim.step} value={rule.value} disabled={ctl.locked} onChange={(e) => { setVal(Number(e.target.value)); setRes(null); }} aria-label="value" className="w-24 rounded-lg border-2 border-indigo-200 bg-white px-2 py-2 min-h-11" />
        <span>{sim.unit} THEN {t(sim.actuator[0])}</span>
      </div>
      {!ctl.locked && <Button onClick={() => { const r = evaluateRule(sim, rule); setRes(r); ctl.check(r.pass, r.pass ? { bn: 'দারুণ! নিয়মটি সব পরিস্থিতিতে ঠিক কাজ করেছে। 🤖🎉', en: 'Great! Your rule works in every situation. 🤖🎉' } : { bn: `${r.good}/${sim.situations.length} পরিস্থিতি ঠিক — সীমা বদলে আবার পরীক্ষা করো।`, en: `${r.good} of ${sim.situations.length} situations are right — change the limit and test again.` }); }}><Check size={16} /> {x('সব পরিস্থিতিতে পরীক্ষা', 'Test every situation')}</Button>}
      {res && (
        <ul className="grid gap-1.5 sm:grid-cols-2" aria-live="polite">
          {res.rows.map((r, i) => (
            <li key={i} className={`rounded-lg p-2 text-sm ring-1 ${r.ok ? 'bg-green-50 ring-green-200' : 'bg-red-50 ring-red-200'}`}>{r.ok ? '✅' : '❌'} <b>{t(r.s.label)}</b> ({r.s.reading}{sim.unit}): {r.out ? t(sim.actuator[0]) : t(sim.actuator[1])} {!r.ok && `— ${x('হওয়া উচিত', 'should be')} ${r.s.expected ? t(sim.actuator[0]) : t(sim.actuator[1])}`}</li>
          ))}
        </ul>
      )}
      <p className="text-xs text-indigo-900/70">🧪 {x('এটি browser-এর simulation — কোনো সত্যিকারের hardware লাগে না।', 'This is a browser simulation — no real hardware is needed.')}</p>
    </div>
  );
}
