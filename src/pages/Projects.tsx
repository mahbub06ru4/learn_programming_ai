import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Download, FolderOpen, Trash2, XCircle } from 'lucide-react';
import type { Project, SavedProject } from '@/types';
import { PROJECTS, TRACKS, projectById, trackById } from '@/curriculum';
import { Button, Card, LinkButton, Note, PageTitle, Pill, TRACK_COLORS } from '@/components/common/ui';
import { runWebChecks } from '@/engines/web-playground/engine';
import { useI18n } from '@/hooks/useI18n';
import { actions, useAll } from '@/store/progress';
import type { TrackId } from '@/types';

const ENV_LABEL: Record<Project['env'], string> = { web: 'HTML/CSS/JS', python: 'Python', blocks: 'Blocks', sql: 'SQL', sim: 'Simulation' };

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ProjectsPage() {
  const { id } = useParams();
  return id ? <ProjectDetail id={id} /> : <Gallery />;
}

function Gallery() {
  const { x, t } = useI18n();
  const p = useAll();
  const [filter, setFilter] = useState<TrackId | 'all'>('all');
  const list = PROJECTS.filter((pr) => filter === 'all' || pr.trackId === filter);
  const nav = useNavigate();
  return (
    <div className="space-y-6">
      <PageTitle emoji="🖼️" title={x('Project Gallery', 'Project gallery')} subtitle={x('নিজের হাতে কিছু বানাও। সংরক্ষিত project শুধু তোমার ডিভাইসে থাকে — ইচ্ছে হলে file হিসেবে export করে রাখতে পারো।', 'Build something with your own hands. Saved projects stay on your device — export them as files to keep a copy.')} />
      <div role="group" aria-label="filter" className="flex flex-wrap gap-2">
        {([['all', x('সব', 'All')], ...TRACKS.map((tr) => [tr.id, `${tr.emoji} ${t(tr.name)}`])] as [string, string][]).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k as TrackId | 'all')} className={`rounded-lg px-3 py-1.5 text-sm font-bold min-h-9 ${filter === k ? 'bg-indigo-700 text-white' : 'bg-white ring-1 ring-indigo-200 text-indigo-900'}`}>{label}</button>
        ))}
      </div>
      <section aria-label="ideas" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((pr) => {
          const tr = trackById(pr.trackId);
          const done = p.projects[pr.id]?.done;
          return (
            <Link key={pr.id} to={`/projects/${pr.id}`} className={`rounded-2xl p-4 ring-2 transition hover:shadow-md ${TRACK_COLORS[tr.color].bg} ${TRACK_COLORS[tr.color].ring}`}>
              <div className="flex items-center gap-2"><Pill tone="gray">{ENV_LABEL[pr.env]}</Pill><Pill tone="indigo">{tr.emoji} {t(tr.name)}</Pill>{done && <Pill tone="green"><CheckCircle2 size={12} /> {x('সম্পন্ন', 'Done')}</Pill>}</div>
              <h2 className="mt-2 font-extrabold">{t(pr.title)}</h2>
              <p className="mt-1 text-sm">{t(pr.brief)}</p>
            </Link>
          );
        })}
      </section>

      <section aria-labelledby="mine">
        <h2 id="mine" className="mb-2 text-xl font-extrabold">{x('আমার সংরক্ষিত project', 'My saved projects')} ({p.saved.length})</h2>
        {p.saved.length === 0 ? (
          <Note>{x('এখনো কিছু সংরক্ষণ করোনি। Playground-এ কিছু বানিয়ে “সংরক্ষণ” চাপো।', 'Nothing saved yet. Build something in the Playground and press “Save”.')}</Note>
        ) : (
          <ul className="grid gap-2 md:grid-cols-2">
            {p.saved.map((s) => <SavedRow key={s.id} s={s} onOpen={() => nav(`/playground?saved=${s.id}`)} />)}
          </ul>
        )}
      </section>
    </div>
  );
}

function SavedRow({ s, onOpen }: { s: SavedProject; onOpen: () => void }) {
  const { x } = useI18n();
  const [confirm, setConfirm] = useState(false);
  return (
    <li className="rounded-xl bg-white p-3 ring-1 ring-indigo-100">
      <div className="flex flex-wrap items-center gap-2">
        <b className="flex-1">{s.title}</b>
        <Pill tone="gray">{s.env}</Pill>
        <span className="text-xs text-indigo-900/70">{new Date(s.updatedAt).toLocaleDateString()}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button tone="ghost" onClick={onOpen}><FolderOpen size={16} /> {x('খোলো', 'Open')}</Button>
        <Button tone="ghost" onClick={() => download(`${s.title.replace(/[^\w-]+/g, '_') || 'project'}.json`, JSON.stringify(s, null, 2))}><Download size={16} /> Export</Button>
        {confirm ? (
          <>
            <Button tone="danger" onClick={() => actions.deleteSaved(s.id)}>{x('হ্যাঁ, মুছো', 'Yes, delete')}</Button>
            <Button tone="ghost" onClick={() => setConfirm(false)}>{x('না', 'No')}</Button>
          </>
        ) : <Button tone="danger" onClick={() => setConfirm(true)}><Trash2 size={16} /> {x('মুছো', 'Delete')}</Button>}
      </div>
    </li>
  );
}

function ProjectDetail({ id }: { id: string }) {
  const { x, t } = useI18n();
  const p = useAll();
  const pr = projectById(id);
  const [self, setSelf] = useState<boolean[]>([]);
  if (!pr) return <Card><h1 className="font-bold">{x('Project পাওয়া যায়নি', 'Project not found')}</h1><LinkButton to="/projects" className="mt-2">{x('Gallery', 'Gallery')}</LinkButton></Card>;
  const tr = trackById(pr.trackId);
  const done = !!p.projects[pr.id]?.done;
  const mine = p.saved.filter((s) => s.projectId === pr.id).sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const web = mine?.data;
  const webResults = pr.env === 'web' && pr.checks && web ? runWebChecks(pr.checks, { html: web.html ?? '', css: web.css ?? '', js: web.js ?? '' }) : null;
  const pyOk = pr.env === 'python' && pr.pythonMustContain && mine ? pr.pythonMustContain.every((k) => (mine.data.python ?? '').includes(k)) : null;
  const autoOk = pr.env === 'web' ? !!webResults && webResults.every((r) => r.pass) : pr.env === 'python' ? !!pyOk : null;
  const ownChecks = pr.steps.length > 0 && self.filter(Boolean).length >= pr.steps.length;
  const canFinish = autoOk === null ? ownChecks : autoOk && ownChecks;
  const target = pr.env === 'sim' ? (pr.id === 'p-classifier' ? '/games' : '/games') : `/playground?project=${pr.id}`;
  return (
    <div className="space-y-4">
      <Link to="/projects" className="inline-flex items-center gap-1 font-bold text-indigo-700 underline"><ArrowLeft size={16} /> {x('Gallery', 'Gallery')}</Link>
      <Card>
        <div className="flex flex-wrap items-center gap-2"><Pill tone="gray">{ENV_LABEL[pr.env]}</Pill><Pill tone="indigo">{tr.emoji} {t(tr.name)}</Pill>{done && <Pill tone="green"><CheckCircle2 size={12} /> {x('সম্পন্ন', 'Done')}</Pill>}</div>
        <h1 className="mt-2 text-2xl font-extrabold">{t(pr.title)}</h1>
        <p className="mt-1">{t(pr.brief)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <LinkButton to={target} tone="sun">{pr.env === 'sim' ? x('Simulation-এ যাও (Games)', 'Go to the simulation (Games)') : mine ? x('Playground-এ চালিয়ে যাও', 'Continue in the Playground') : x('Playground-এ শুরু করো', 'Start in the Playground')}</LinkButton>
          {mine && <LinkButton to={`/playground?saved=${mine.id}`} tone="ghost">{x('আমার সংরক্ষিত version', 'My saved version')}</LinkButton>}
        </div>
        {pr.env === 'sim' && <div className="mt-3"><Note tone="amber">{x('এই project-টি Games কেন্দ্রের simulation দিয়ে করতে হয় (AI Trainer / Robot Rules)। ফল সংরক্ষণ করা যায় না, তাই নিজে নিশ্চিত করো।', 'This project uses a simulation in the Games centre (AI Trainer / Robot Rules). Results are not saved, so confirm it yourself.')}</Note></div>}
      </Card>

      <Card>
        <h2 className="mb-2 font-extrabold">{x('ধাপ (নিজে tick দাও)', 'Steps (tick them yourself)')}</h2>
        <ul className="space-y-1.5">
          {pr.steps.map((s, i) => (
            <li key={i}>
              <label className="flex items-start gap-2 min-h-9"><input type="checkbox" className="mt-1 h-5 w-5" checked={!!self[i]} onChange={(e) => setSelf((a) => { const n = [...a]; n[i] = e.target.checked; return n; })} /> <span>{t(s)}</span></label>
            </li>
          ))}
        </ul>
      </Card>

      {webResults && (
        <Card>
          <h2 className="mb-2 font-extrabold">{x('স্বয়ংক্রিয় পরীক্ষা (তোমার সংরক্ষিত code)', 'Automatic checks (your saved code)')}</h2>
          <ul className="space-y-1">{webResults.map((r, i) => <li key={i} className="flex items-center gap-2 text-sm">{r.pass ? <CheckCircle2 size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />} {t(r.check.label)}</li>)}</ul>
          <p className="mt-2 text-xs text-indigo-900/70">{x('এই পরীক্ষা কোডের লেখা দেখে — সৌন্দর্য বিচার করে না।', 'These checks look at the code text — they do not judge how nice it looks.')}</p>
        </Card>
      )}
      {pr.env === 'web' && !mine && <Note>{x('আগে Playground-এ কাজ করে “সংরক্ষণ” দিলে এখানে স্বয়ংক্রিয় পরীক্ষা দেখাবে।', 'Work in the Playground and press “Save” first; automatic checks will then appear here.')}</Note>}
      {pr.env === 'python' && (
        <Card>
          <h2 className="mb-1 font-extrabold">{x('Code-এ থাকা দরকার', 'Your code should contain')}</h2>
          <p className="flex flex-wrap gap-2">{(pr.pythonMustContain ?? []).map((k) => <code key={k} className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-sm ring-1 ring-indigo-200">{k}</code>)}</p>
          {mine ? <p className="mt-2 text-sm">{pyOk ? <span className="text-green-800">✅ {x('সংরক্ষিত code-এ আছে', 'Found in your saved code')}</span> : <span className="text-orange-800">⏳ {x('সংরক্ষিত code-এ এখনো সব নেই', 'Not everything is in your saved code yet')}</span>}</p> : <p className="mt-2 text-sm">{x('আগে Playground-এ কাজ করে সংরক্ষণ করো।', 'Work in the Playground and save first.')}</p>}
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {done ? <p className="font-bold text-green-700"><CheckCircle2 className="mr-1 inline" /> {x('এই project সম্পন্ন! 🎉', 'Project complete! 🎉')}</p> : (
          <>
            <Button tone="leaf" disabled={!canFinish} onClick={() => actions.completeProject(pr.id)}><Circle size={16} /> {x('আমার project শেষ', 'I finished this project')}</Button>
            {!canFinish && <span className="text-sm text-indigo-900/80">{x('সব ধাপে tick দাও' + (autoOk === false ? ' ও স্বয়ংক্রিয় পরীক্ষা পাস করাও' : ''), 'Tick every step' + (autoOk === false ? ' and pass the automatic checks' : ''))}</span>}
          </>
        )}
      </div>
    </div>
  );
}
