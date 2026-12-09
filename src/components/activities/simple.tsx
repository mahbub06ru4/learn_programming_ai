import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Play } from 'lucide-react';
import type { BinaryActivity, BugActivity, ChoiceActivity, DemoActivity, MatchActivity, PredictActivity, SequenceActivity, SortActivity } from '@/types';
import { shuffle } from '@/engines/assessment/engine';
import { useI18n } from '@/hooks/useI18n';
import { Button } from '@/components/common/ui';
import { runPython } from '@/engines/python/client';
import type { Ctl } from './Shell';

const mono = 'font-mono text-sm';

/* ------------------------------ 1. sequence ------------------------------ */
export function SequenceBody({ a, ctl }: { a: SequenceActivity; ctl: Ctl }) {
  const { t, x } = useI18n();
  const n = a.items.length;
  const [order, setOrder] = useState<number[]>(() => {
    const base = Array.from({ length: n }, (_, i) => i);
    for (let k = 0; k < 5; k++) {
      const s = shuffle(base, ctl.seed + k);
      if (s.some((v, i) => v !== i)) return s;
    }
    return [...base].reverse();
  });
  const [checked, setChecked] = useState(false);
  const move = (i: number, d: -1 | 1) => {
    if (ctl.locked) return;
    const j = i + d;
    if (j < 0 || j >= n) return;
    setChecked(false);
    setOrder((o) => { const c = [...o]; [c[i], c[j]] = [c[j], c[i]]; return c; });
  };
  const shown = ctl.revealed ? a.items.map((_, i) => i) : order;
  return (
    <div>
      <ol className="space-y-2">
        {shown.map((item, pos) => {
          const right = item === pos;
          return (
            <li key={item} className={`flex items-center gap-2 rounded-xl p-2 ring-2 ${checked ? (right ? 'bg-green-50 ring-green-300' : 'bg-red-50 ring-red-300') : 'bg-indigo-50 ring-indigo-100'}`}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-indigo-700 text-sm font-bold text-white">{pos + 1}</span>
              <span className="flex-1">{t(a.items[item])}</span>
              <button type="button" aria-label={x('উপরে', 'Move up')} disabled={ctl.locked || pos === 0} onClick={() => move(pos, -1)} className="grid h-11 w-11 place-items-center rounded-lg bg-white text-indigo-800 ring-1 ring-indigo-200 disabled:opacity-30"><ArrowUp size={18} /></button>
              <button type="button" aria-label={x('নিচে', 'Move down')} disabled={ctl.locked || pos === n - 1} onClick={() => move(pos, 1)} className="grid h-11 w-11 place-items-center rounded-lg bg-white text-indigo-800 ring-1 ring-indigo-200 disabled:opacity-30"><ArrowDown size={18} /></button>
            </li>
          );
        })}
      </ol>
      {!ctl.locked && (
        <Button className="mt-3" onClick={() => { setChecked(true); ctl.check(order.every((v, i) => v === i)); }}><Check size={16} /> {x('ঠিক আছে কিনা দেখো', 'Check order')}</Button>
      )}
    </div>
  );
}

/* ------------------------------ 2/3/4. choice ------------------------------ */
export function ChoiceBody({ a, ctl }: { a: ChoiceActivity; ctl: Ctl }) {
  const { t, x } = useI18n();
  const multi = a.answers.length > 1;
  const idx = useMemo(() => {
    const base = a.options.map((_, i) => i);
    return a.variant === 'true-false' ? base : shuffle(base, ctl.seed);
  }, [a, ctl.seed]);
  const [sel, setSel] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const correct = new Set(a.answers);
  const pick = (i: number) => {
    if (ctl.locked) return;
    if (multi) { setSel((s) => (s.includes(i) ? s.filter((v) => v !== i) : [...s, i])); return; }
    setSel([i]);
    setLast(i);
    ctl.check(correct.has(i), a.why?.[i]);
  };
  const submit = () => { setLast(null); ctl.check(sel.length === correct.size && sel.every((s) => correct.has(s))); };
  return (
    <div>
      {a.scenario && <div className="mb-3 rounded-xl bg-yellow-50 p-3 ring-1 ring-yellow-200">📖 {t(a.scenario)}</div>}
      <div className={a.variant === 'true-false' ? 'grid grid-cols-2 gap-3' : 'grid gap-2'}>
        {idx.map((i) => {
          const chosen = sel.includes(i);
          const showRight = ctl.revealed && correct.has(i);
          const wrongChosen = !multi && last === i && !ctl.solved && !correct.has(i);
          return (
            <button key={i} type="button" disabled={ctl.locked} onClick={() => pick(i)} aria-pressed={chosen}
              className={`flex items-center gap-2 rounded-xl p-3 text-left font-semibold ring-2 transition min-h-12 ${showRight || (ctl.solved && correct.has(i) && chosen) ? 'bg-green-100 ring-green-400' : wrongChosen ? 'bg-red-50 ring-red-300 shake' : chosen ? 'bg-indigo-100 ring-indigo-500' : 'bg-white ring-indigo-100 hover:bg-indigo-50'}`}>
              {multi && <span className={`grid h-5 w-5 place-items-center rounded border-2 ${chosen ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-indigo-300'}`}>{chosen && <Check size={12} />}</span>}
              <span>{t(a.options[i])}</span>
            </button>
          );
        })}
      </div>
      {multi && !ctl.locked && <Button className="mt-3" onClick={submit} disabled={!sel.length}><Check size={16} /> {x('জমা দাও', 'Submit')}</Button>}
    </div>
  );
}

/* ------------------------------ 5. match ------------------------------ */
export function MatchBody({ a, ctl }: { a: MatchActivity; ctl: Ctl }) {
  const { t, x } = useI18n();
  const right = useMemo(() => shuffle(a.pairs.map((_, i) => i), ctl.seed), [a, ctl.seed]);
  const [pickL, setPickL] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [bad, setBad] = useState<number | null>(null);
  const all = ctl.revealed ? new Set(a.pairs.map((_, i) => i)) : done;
  const onRight = (j: number) => {
    if (ctl.locked || pickL === null) return;
    if (pickL === j) {
      const nd = new Set(done).add(j);
      setDone(nd);
      setPickL(null);
      setBad(null);
      if (nd.size === a.pairs.length) ctl.check(true);
      else ctl.say({ bn: 'ঠিক জোড়া! চালিয়ে যাও।', en: 'A correct pair! Keep going.' }, true);
    } else {
      setBad(j);
      ctl.check(false, { bn: 'এই জোড়াটি মেলেনি। আরেকটি চেষ্টা করো।', en: 'Those two do not match. Try another.' });
      setPickL(null);
    }
  };
  return (
    <div>
      <p className="mb-2 text-sm text-indigo-900/70">{x('বাঁ দিক থেকে একটি, তারপর ডান দিক থেকে তার জোড়াটি ছুঁয়ে বাছো।', 'Tap one on the left, then tap its partner on the right.')}</p>
      <div className="grid grid-cols-2 gap-3">
        <ul className="space-y-2">
          {a.pairs.map(([l], i) => (
            <li key={i}>
              <button type="button" disabled={all.has(i) || ctl.locked} onClick={() => { setPickL(i); setBad(null); }} aria-pressed={pickL === i}
                className={`w-full rounded-xl p-3 text-left font-semibold ring-2 min-h-12 ${all.has(i) ? 'bg-green-100 ring-green-400' : pickL === i ? 'bg-indigo-200 ring-indigo-600' : 'bg-white ring-indigo-100 hover:bg-indigo-50'}`}>{t(l)}</button>
            </li>
          ))}
        </ul>
        <ul className="space-y-2">
          {right.map((j) => (
            <li key={j}>
              <button type="button" disabled={all.has(j) || ctl.locked || pickL === null} onClick={() => onRight(j)}
                className={`w-full rounded-xl p-3 text-left font-semibold ring-2 min-h-12 ${all.has(j) ? 'bg-green-100 ring-green-400' : bad === j ? 'bg-red-50 ring-red-300 shake' : 'bg-white ring-indigo-100 hover:bg-indigo-50 disabled:opacity-70'}`}>{t(a.pairs[j][1])}</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------ 6. sort ------------------------------ */
export function SortBody({ a, ctl }: { a: SortActivity; ctl: Ctl }) {
  const { t, x } = useI18n();
  const order = useMemo(() => shuffle(a.items.map((_, i) => i), ctl.seed), [a, ctl.seed]);
  const [put, setPut] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const view = ctl.revealed ? Object.fromEntries(a.items.map((it, i) => [i, it.bucket])) : put;
  const allPlaced = a.items.every((_, i) => view[i] !== undefined);
  return (
    <div>
      <ul className="space-y-2">
        {order.map((i) => {
          const it = a.items[i];
          const okNow = checked && view[i] === it.bucket;
          const badNow = checked && view[i] !== undefined && view[i] !== it.bucket;
          return (
            <li key={i} className={`rounded-xl p-3 ring-2 ${okNow ? 'bg-green-50 ring-green-300' : badNow ? 'bg-red-50 ring-red-300' : 'bg-white ring-indigo-100'}`}>
              <p className="mb-2 font-semibold">{t(it.label)}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t(it.label)}>
                {a.buckets.map((b, bi) => (
                  <button key={bi} type="button" disabled={ctl.locked} aria-pressed={view[i] === bi} onClick={() => { setChecked(false); setPut((p) => ({ ...p, [i]: bi })); }}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold ring-2 min-h-11 ${view[i] === bi ? 'bg-indigo-600 text-white ring-indigo-700' : 'bg-indigo-50 text-indigo-900 ring-indigo-100 hover:bg-indigo-100'}`}>{t(b)}</button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      {!ctl.locked && <Button className="mt-3" disabled={!allPlaced} onClick={() => { setChecked(true); ctl.check(a.items.every((it, i) => put[i] === it.bucket)); }}><Check size={16} /> {x('দেখো ঠিক হলো কিনা', 'Check')}</Button>}
    </div>
  );
}

/* ------------------------------ 12-14. bug hunt ------------------------------ */
export function BugBody({ a, ctl }: { a: BugActivity; ctl: Ctl }) {
  const { t, x } = useI18n();
  const [line, setLine] = useState<number | null>(null);
  const [found, setFound] = useState(false);
  const fixes = useMemo(() => shuffle(a.fixes.map((_, i) => i), ctl.seed), [a, ctl.seed]);
  const isCode = a.lang !== 'text';
  const foundNow = found || ctl.revealed;
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-indigo-900">{foundNow ? x('ধাপ ২: ঠিক করার উপায় বাছো', 'Step 2: choose the fix') : x('ধাপ ১: ভুল লাইনটি ছুঁয়ে বাছো', 'Step 1: tap the line with the bug')}</p>
      <ol className={`overflow-x-auto rounded-xl bg-slate-900 p-2 text-slate-100 ${isCode ? mono : 'text-base'}`}>
        {a.lines.map((l, i) => (
          <li key={i}>
            <button type="button" disabled={foundNow || ctl.locked} onClick={() => { setLine(i); if (i === a.bugLine) { setFound(true); ctl.say(a.bugWhy, true); } else ctl.check(false, { bn: 'এই লাইনটি ঠিকই আছে। আবার ভালো করে পড়ো।', en: 'That line is fine. Read again carefully.' }); }}
              className={`flex w-full gap-3 rounded-lg px-2 py-1.5 text-left min-h-9 ${foundNow && i === a.bugLine ? 'bg-red-500/30 ring-2 ring-red-400' : line === i ? 'bg-yellow-500/20' : 'hover:bg-white/10'}`}>
              <span className="w-5 shrink-0 text-right text-slate-400">{i + 1}</span>
              <span className="whitespace-pre-wrap">{l}</span>
            </button>
          </li>
        ))}
      </ol>
      {foundNow && (
        <div className="mt-3">
          <div className="mb-2 rounded-xl bg-red-50 p-2.5 text-sm text-red-900 ring-1 ring-red-200">🐞 {t(a.bugWhy)}</div>
          <div className="grid gap-2">
            {fixes.map((i) => (
              <button key={i} type="button" disabled={ctl.locked} onClick={() => ctl.check(i === a.correctFix, i === a.correctFix ? { bn: 'দারুণ! তুমি bug ঠিক করেছ। 🐞✅', en: 'Great! You fixed the bug. 🐞✅' } : undefined)}
                className={`rounded-xl p-3 text-left ring-2 min-h-12 ${isCode ? mono : ''} ${ctl.revealed && i === a.correctFix ? 'bg-green-100 ring-green-400' : 'bg-white ring-indigo-100 hover:bg-indigo-50'}`}>{a.fixes[i]}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ 15/16. predict ------------------------------ */
export function PredictBody({ a, ctl }: { a: PredictActivity; ctl: Ctl }) {
  const { x } = useI18n();
  const [val, setVal] = useState('');
  const [out, setOut] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const opts = useMemo(() => (a.options ? shuffle(a.options, ctl.seed) : null), [a, ctl.seed]);
  const ok = (v: string) => a.answers.some((s) => s.trim() === v.trim());
  async function run() {
    setBusy(true);
    const r = await runPython(a.code, [], 8000, true);
    setOut(r.ok ? r.stdout.trim() : (r.error ?? 'error'));
    setBusy(false);
  }
  return (
    <div>
      <pre className={`overflow-x-auto rounded-xl bg-slate-900 p-3 text-slate-100 ${mono}`}>{a.code}</pre>
      {opts ? (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={x('উত্তর', 'Answer')}>
          {opts.map((o) => (
            <button key={o} type="button" disabled={ctl.locked} onClick={() => { setVal(o); ctl.check(ok(o)); }}
              className={`rounded-xl px-4 py-2 ring-2 min-h-11 ${mono} ${ctl.revealed && ok(o) ? 'bg-green-100 ring-green-400' : val === o && ctl.solved ? 'bg-green-100 ring-green-400' : 'bg-white ring-indigo-200 hover:bg-indigo-50'}`}>{o}</button>
          ))}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="block text-sm font-semibold">{x('কী ছাপা হবে?', 'What will be printed?')}
            <input value={ctl.revealed ? a.answers[0] : val} disabled={ctl.locked} onChange={(e) => setVal(e.target.value)} className={`mt-1 block w-56 rounded-xl border-2 border-indigo-200 px-3 py-2 ${mono}`} />
          </label>
          <Button onClick={() => ctl.check(ok(val))} disabled={ctl.locked || !val.trim()}><Check size={16} /> {x('দেখো', 'Check')}</Button>
        </div>
      )}
      {a.canRun && (
        <div className="mt-3">
          <Button tone="ghost" onClick={run} disabled={busy}><Play size={16} /> {busy ? x('চলছে…', 'Running…') : x('সত্যিকারের Python-এ চালিয়ে দেখি', 'Run it in real Python')}</Button>
          {out !== null && <pre className={`mt-2 rounded-xl bg-indigo-50 p-3 ring-1 ring-indigo-200 ${mono}`}>{out || x('(কিছু ছাপা হয়নি)', '(nothing printed)')}</pre>}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ 26. trace ------------------------------ */
export function TraceBody({ a, ctl }: { a: DemoActivity; ctl: Ctl }) {
  const { t, x } = useI18n();
  const [step, setStep] = useState(0);
  const atEnd = step >= a.code.length - 1;
  const state = a.states[Math.min(step, a.states.length - 1)];
  const opts = useMemo(() => shuffle(a.options.map((_, i) => i), ctl.seed), [a, ctl.seed]);
  return (
    <div>
      <ol className={`rounded-xl bg-slate-900 p-2 text-slate-100 ${mono}`}>
        {a.code.map((l, i) => (
          <li key={i} className={`flex gap-3 rounded-lg px-2 py-1 ${i === step ? 'bg-yellow-400/25 ring-1 ring-yellow-300' : i < step ? 'opacity-60' : 'opacity-90'}`}>
            <span className="w-5 text-right text-slate-400">{i + 1}</span><span className="whitespace-pre-wrap">{l}</span>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button tone="ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>← {x('আগের', 'Back')}</Button>
        <Button tone="ghost" disabled={atEnd} onClick={() => setStep((s) => s + 1)}>{x('পরের', 'Next')} →</Button>
        <span className="text-xs text-indigo-900/70">{step + 1} / {a.code.length}</span>
      </div>
      <div className={`mt-2 flex flex-wrap gap-2 ${mono}`} aria-live="polite">
        {Object.entries(state).map(([k, v]) => (
          <span key={k} className="rounded-lg bg-indigo-100 px-3 py-1.5 text-indigo-900">{k} = <b>{String(v)}</b></span>
        ))}
      </div>
      {atEnd && (
        <div className="mt-4 pop">
          <p className="mb-2 font-bold">{t(a.question)}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {opts.map((i) => (
              <button key={i} type="button" disabled={ctl.locked} onClick={() => ctl.check(i === a.answer)} className={`rounded-xl p-3 font-semibold ring-2 min-h-12 ${ctl.revealed && i === a.answer ? 'bg-green-100 ring-green-400' : 'bg-white ring-indigo-100 hover:bg-indigo-50'}`}>{t(a.options[i])}</button>
            ))}
          </div>
        </div>
      )}
      {!atEnd && <p className="mt-3 text-sm text-indigo-900/70">{x('শেষ ধাপে পৌঁছালে একটি প্রশ্ন আসবে।', 'A question appears when you reach the last step.')}</p>}
    </div>
  );
}

/* ------------------------------ 25. binary ------------------------------ */
export function BinaryBody({ a, ctl }: { a: BinaryActivity; ctl: Ctl }) {
  const { x } = useI18n();
  const [bits, setBits] = useState<boolean[]>(() => Array(a.bits).fill(false));
  const [i, setI] = useState(0);
  const value = bits.reduce((s, b, k) => s + (b ? 2 ** (a.bits - 1 - k) : 0), 0);
  const target = a.targets[Math.min(i, a.targets.length - 1)];
  const done = i >= a.targets.length;
  const bitsShown = ctl.revealed ? [...target.toString(2).padStart(a.bits, '0')].map((c) => c === '1') : bits;
  const confirm = () => {
    if (value === target) {
      if (i + 1 >= a.targets.length) { setI(i + 1); ctl.check(true); }
      else { setI(i + 1); setBits(Array(a.bits).fill(false)); ctl.say({ bn: 'ঠিক! পরের সংখ্যা।', en: 'Correct! Next number.' }, true); }
    } else ctl.check(false, { bn: `এখন সংখ্যাটি ${value}, কিন্তু লক্ষ্য ${target}। সুইচ বদলাও।`, en: `Right now it is ${value}, but the target is ${target}. Change the switches.` });
  };
  return (
    <div>
      {!done && <p className="mb-3 text-center text-lg">{x('লক্ষ্য সংখ্যা', 'Target number')}: <b className="rounded-xl bg-orange-100 px-3 py-1 text-2xl">{target}</b> <span className="text-sm text-indigo-900/60">({Math.min(i + 1, a.targets.length)}/{a.targets.length})</span></p>}
      <div className="flex justify-center gap-2" role="group" aria-label="bits">
        {bitsShown.map((b, k) => (
          <button key={k} type="button" disabled={ctl.locked} aria-pressed={b} aria-label={`${2 ** (a.bits - 1 - k)}`} onClick={() => setBits((o) => o.map((v, q) => (q === k ? !v : v)))}
            className={`flex w-16 flex-col items-center rounded-2xl p-2 ring-2 min-h-24 ${b ? 'bg-yellow-300 ring-yellow-500' : 'bg-slate-100 ring-slate-300'}`}>
            <span className="text-3xl font-extrabold">{b ? 1 : 0}</span>
            <span className="text-xs font-semibold text-indigo-900/70">{2 ** (a.bits - 1 - k)}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-indigo-900">{x('এখন মান', 'Current value')}: <b className="text-xl">{ctl.revealed ? target : value}</b></p>
      {!ctl.locked && !done && <div className="mt-2 text-center"><Button onClick={confirm}><Check size={16} /> {x('এই সংখ্যাটি হয়েছে', 'This is my number')}</Button></div>}
    </div>
  );
}

