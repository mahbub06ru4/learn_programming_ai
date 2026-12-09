import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Loader2, Play, RotateCcw, Square, Smartphone, Tablet, Monitor } from 'lucide-react';
import type { Database } from 'sql.js';
import { CodeEditor } from '@/components/common/CodeEditor';
import { Button, Note } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';
import { explainPythonError, type PyRun } from '@/engines/python/core';
import { pyStatus, runPython, stopPython, subscribePy } from '@/engines/python/client';
import { buildSrcDoc } from '@/engines/web-playground/engine';
import { DATASETS, createDb, loadSqlEngine, runSql, type DatasetId, type SqlOut } from '@/engines/sql/engine';

/* ------------------------------------------------------------------ */
/* Python                                                              */
/* ------------------------------------------------------------------ */
export function usePyStatus() {
  return useSyncExternalStore(subscribePy, () => pyStatus().status);
}

export function PythonOutput({ run, busy }: { run: PyRun | null; busy: boolean }) {
  const { x, t } = useI18n();
  const status = usePyStatus();
  if (busy && status === 'loading') return <Note>{x('Python প্রথমবার চালু হচ্ছে — একটু অপেক্ষা করো (ইন্টারনেট ছাড়াই, তোমার browser-এই চলে)…', 'Starting Python for the first time — please wait (it runs inside your browser, no server)…')}</Note>;
  if (!run) return <div className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600">{x('এখানে ফল দেখা যাবে। “চালাও” চাপো।', 'The output appears here. Press “Run”.')}</div>;
  return (
    <div className="space-y-2" aria-live="polite">
      <pre className="min-h-16 overflow-x-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-3 font-mono text-sm text-green-200">{run.stdout || (run.ok ? x('(কিছু ছাপা হয়নি)', '(nothing was printed)') : '')}</pre>
      {!run.ok && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-900 ring-1 ring-red-200">
          <p className="font-mono font-bold">{run.error}{run.errorLine ? ` (${x('লাইন', 'line')} ${run.errorLine})` : ''}</p>
          {run.timedOut ? (
            <p className="mt-1">{x('প্রোগ্রামটি ৮ সেকেন্ডের বেশি চলছিল, তাই থামিয়ে দিয়েছি। loop কি কখনো শেষ হচ্ছে?', 'The program ran longer than 8 seconds so it was stopped. Does your loop ever end?')}</p>
          ) : run.errorType === 'RuntimeLoadError' ? (
            <p className="mt-1">{x('Python runtime লোড হয়নি। পাতাটি আবার খুলে চেষ্টা করো।', 'The Python runtime did not load. Reload the page and try again.')}</p>
          ) : run.errorType !== 'Stopped' ? (
            <p className="mt-1">💡 {t(explainPythonError(run.errorType, run.error))}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function PythonLab({ code, onCode, inputs, onInputs, starter, readOnly, minHeight = 180, expected, extra, showInputs }: {
  code: string; onCode: (v: string) => void; inputs: string; onInputs: (v: string) => void; starter?: string; readOnly?: boolean; minHeight?: number; expected?: string; extra?: React.ReactNode; showInputs?: boolean;
}) {
  const { x } = useI18n();
  const [run, setRun] = useState<PyRun | null>(null);
  const [busy, setBusy] = useState(false);
  const usesInput = showInputs ?? /input\s*\(/.test(code);
  async function go() {
    setBusy(true);
    setRun(null);
    const r = await runPython(code, inputs.split('\n').filter((l, i, a) => l !== '' || i < a.length - 1), 8000, true);
    setRun(r);
    setBusy(false);
  }
  return (
    <div className="space-y-3">
      <CodeEditor value={code} onChange={onCode} lang="python" readOnly={readOnly} minHeight={minHeight} label={x('Python code', 'Python code editor')} />
      {usesInput && (
        <label className="block text-sm font-semibold">
          {x('Inputs (প্রতি লাইনে একটি মান — input() এগুলো পড়বে)', 'Inputs (one value per line — input() reads them)')}
          <textarea value={inputs} onChange={(e) => onInputs(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border-2 border-indigo-200 p-2 font-mono text-sm" />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <Button tone="leaf" onClick={go} disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} {x('চালাও', 'Run')}</Button>
        <Button tone="danger" onClick={() => { stopPython(); setBusy(false); }} disabled={!busy}><Square size={16} /> {x('থামাও', 'Stop')}</Button>
        {starter !== undefined && !readOnly && <Button tone="ghost" onClick={() => { onCode(starter); setRun(null); }}><RotateCcw size={16} /> {x('শুরুর code', 'Reset code')}</Button>}
        {extra}
      </div>
      {expected && <div className="text-sm"><b>{x('প্রত্যাশিত ফল', 'Expected output')}:</b><pre className="mt-1 rounded-lg bg-indigo-50 p-2 font-mono text-xs ring-1 ring-indigo-100">{expected}</pre></div>}
      <PythonOutput run={run} busy={busy} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Web                                                                 */
/* ------------------------------------------------------------------ */
export type WebCode = { html: string; css: string; js: string };

export function WebLab({ code, onCode, editors = ['html', 'css', 'js'], readOnly, minHeight = 150 }: { code: WebCode; onCode: (c: WebCode) => void; editors?: ('html' | 'css' | 'js')[]; readOnly?: boolean; minHeight?: number }) {
  const { x } = useI18n();
  const [tab, setTab] = useState<'html' | 'css' | 'js'>(editors[0]);
  const [view, setView] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [doc, setDoc] = useState(() => buildSrcDoc(code.html, code.css, code.js));
  useEffect(() => {
    const id = setTimeout(() => setDoc(buildSrcDoc(code.html, code.css, code.js)), 350);
    return () => clearTimeout(id);
  }, [code.html, code.css, code.js]);
  const width = view === 'mobile' ? 360 : view === 'tablet' ? 768 : 0;
  const names = { html: 'HTML', css: 'CSS', js: 'JavaScript' } as const;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        {editors.length > 1 && (
          <div role="tablist" className="mb-2 flex gap-1">
            {editors.map((e) => (
              <button key={e} role="tab" aria-selected={tab === e} type="button" onClick={() => setTab(e)} className={`rounded-lg px-3 py-1.5 text-sm font-bold min-h-10 ${tab === e ? 'bg-indigo-700 text-white' : 'bg-indigo-100 text-indigo-900'}`}>{names[e]}</button>
            ))}
          </div>
        )}
        <CodeEditor key={tab} value={code[tab]} onChange={(v) => onCode({ ...code, [tab]: v })} lang={tab} readOnly={readOnly} minHeight={minHeight} label={names[tab]} />
      </div>
      <div>
        <div className="mb-2 flex items-center gap-1" role="group" aria-label={x('প্রিভিউ আকার', 'Preview size')}>
          <span className="mr-1 text-sm font-semibold">{x('Preview', 'Preview')}</span>
          {([['mobile', Smartphone, 'Mobile'], ['tablet', Tablet, 'Tablet'], ['desktop', Monitor, 'Desktop']] as const).map(([v, Icon, lab]) => (
            <button key={v} type="button" aria-pressed={view === v} aria-label={lab} title={lab} onClick={() => setView(v)} className={`grid h-10 w-10 place-items-center rounded-lg ${view === v ? 'bg-indigo-700 text-white' : 'bg-indigo-100 text-indigo-900'}`}><Icon size={18} /></button>
          ))}
        </div>
        <div className="overflow-auto rounded-xl bg-slate-200 p-2">
          <iframe title={x('ওয়েবপেজ preview', 'Web page preview')} sandbox="allow-scripts" srcDoc={doc} className="mx-auto h-72 rounded-lg bg-white shadow" style={{ width: width ? `${width}px` : '100%', maxWidth: '100%' }} />
        </div>
        <p className="mt-1 text-xs text-indigo-900/70">🔒 {x('preview একটি নিরাপদ sandbox-এ চলে: ইন্টারনেট ও তোমার তথ্যে প্রবেশ করতে পারে না।', 'The preview runs in a locked sandbox: it cannot reach the internet or your data.')}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SQL                                                                 */
/* ------------------------------------------------------------------ */
export function useSql(dataset: DatasetId, resetKey?: unknown) {
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'error'; db?: Database; error?: string }>({ status: 'loading' });
  useEffect(() => {
    let dead = false;
    let db: Database | undefined;
    setState({ status: 'loading' });
    loadSqlEngine().then((SQL) => {
      if (dead) return;
      db = createDb(SQL, dataset);
      setState({ status: 'ready', db });
    }).catch((e) => !dead && setState({ status: 'error', error: String(e?.message ?? e) }));
    return () => { dead = true; db?.close(); };
  }, [dataset, resetKey]);
  return state;
}

export function SqlResult({ out }: { out: SqlOut | null }) {
  const { x } = useI18n();
  if (!out) return <div className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600">{x('এখানে ফল দেখা যাবে।', 'Results appear here.')}</div>;
  if (!out.ok) return <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-900 ring-1 ring-red-200"><b>SQL {x('ভুল', 'error')}:</b> <span className="font-mono">{out.error}</span><p className="mt-1">💡 {x('বানান, কমা এবং টেবিলের নাম মিলিয়ে দেখো।', 'Check spelling, commas and the table name.')}</p></div>;
  if (!out.columns.length) return <div className="rounded-xl bg-green-50 p-3 text-sm text-green-900 ring-1 ring-green-200">✅ {x('কমান্ড চলেছে (কোনো সারি ফেরত আসেনি)।', 'The command ran (no rows returned).')}</div>;
  return (
    <div className="overflow-auto rounded-xl ring-1 ring-indigo-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-indigo-100"><tr>{out.columns.map((c) => <th key={c} className="px-3 py-1.5 font-bold">{c}</th>)}</tr></thead>
        <tbody>{out.rows.slice(0, 100).map((r, i) => <tr key={i} className="odd:bg-white even:bg-indigo-50/50">{r.map((v, k) => <td key={k} className="px-3 py-1.5 font-mono">{v === null ? 'NULL' : String(v)}</td>)}</tr>)}</tbody>
      </table>
      <p className="px-3 py-1 text-xs text-indigo-900/70">{out.rows.length} {x('সারি', 'rows')}</p>
    </div>
  );
}

export function SchemaView({ dataset }: { dataset: DatasetId }) {
  const { x } = useI18n();
  const cols = useMemo(() => /CREATE TABLE (\w+) \(([^)]*)\)/.exec(DATASETS[dataset]), [dataset]);
  return (
    <div className="rounded-xl bg-indigo-50 p-3 text-sm ring-1 ring-indigo-100">
      <b>{x('টেবিল', 'Table')}: </b><code className="font-mono">{cols?.[1]}</code>
      <div className="mt-1 flex flex-wrap gap-1">{cols?.[2].split(',').map((c) => <code key={c} className="rounded bg-white px-1.5 py-0.5 font-mono text-xs ring-1 ring-indigo-200">{c.trim()}</code>)}</div>
    </div>
  );
}

export function SqlLab({ dataset, sql, onSql, extra, minHeight = 110 }: { dataset: DatasetId; sql: string; onSql: (s: string) => void; extra?: React.ReactNode; minHeight?: number }) {
  const { x } = useI18n();
  const [resetKey, setResetKey] = useState(0);
  const st = useSql(dataset, resetKey);
  const [out, setOut] = useState<SqlOut | null>(null);
  return (
    <div className="space-y-3">
      <SchemaView dataset={dataset} />
      <CodeEditor value={sql} onChange={onSql} lang="sql" minHeight={minHeight} label="SQL" />
      <div className="flex flex-wrap gap-2">
        <Button tone="leaf" disabled={st.status !== 'ready'} onClick={() => st.db && setOut(runSql(st.db, sql))}><Play size={16} /> {x('চালাও', 'Run')}</Button>
        <Button tone="ghost" onClick={() => { setResetKey((k) => k + 1); setOut(null); }}><RotateCcw size={16} /> {x('ডেটা আগের অবস্থায়', 'Reset data')}</Button>
        {extra}
      </div>
      {st.status === 'loading' && <p className="text-sm"><Loader2 size={14} className="mr-1 inline animate-spin" />{x('SQL ইঞ্জিন লোড হচ্ছে…', 'Loading the SQL engine…')}</p>}
      {st.status === 'error' && <Note tone="red">SQL engine error: {st.error}</Note>}
      <SqlResult out={out} />
    </div>
  );
}

