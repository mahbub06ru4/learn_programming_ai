import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, CircleDot, Clock } from 'lucide-react';
import { ASSESSMENTS, MODULES, lessonsOfModule, trackById } from '@/curriculum';
import { Card, LinkButton, Note, Pill, ProgressBar, Stars, TRACK_COLORS } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';
import { useAll } from '@/store/progress';
import { lessonState, moduleStats, nextLesson, trackStats } from '@/utils/info';
import type { TrackId } from '@/types';

export default function TrackPage() {
  const { id = '' } = useParams();
  const { x, t } = useI18n();
  const p = useAll();
  const track = (['little-thinkers', 'junior-explorers', 'young-creators', 'future-innovators'] as string[]).includes(id) ? trackById(id as TrackId) : null;
  if (!track) return <Card><h1 className="text-xl font-bold">{x('এই পথটি পাওয়া যায়নি', 'Path not found')}</h1><LinkButton to="/paths" className="mt-2">{x('সব পথ', 'All paths')}</LinkButton></Card>;
  const c = TRACK_COLORS[track.color];
  const s = trackStats(p, track.id);
  const nx = nextLesson(p, track.id);
  const mods = MODULES.filter((m) => m.trackId === track.id);
  return (
    <div className="space-y-5">
      <header className={`rounded-3xl p-5 ring-2 sm:p-7 ${c.bg} ${c.ring}`}>
        <div className="flex items-center gap-3"><span className="text-5xl" aria-hidden>{track.emoji}</span><div><h1 className={`text-2xl font-extrabold sm:text-3xl ${c.text}`}>{t(track.name)}</h1><p className="font-semibold">{x('বয়স', 'Ages')} {track.ageRange} · {t(track.grades)}</p></div></div>
        <p className="mt-3 max-w-3xl">{t(track.summary)}</p>
        <div className="mt-3 max-w-md"><ProgressBar value={s.ratio} tone="green" label="track" /><p className="mt-1 text-sm font-semibold">{s.done}/{s.total} {x('পাঠ', 'lessons')} · ⭐ {s.stars}/{s.maxStars}</p></div>
        {nx && <LinkButton to={`/lesson/${nx.id}`} tone="sun" className="mt-3">{s.done ? x('পরের পাঠ', 'Next lesson') : x('শুরু করো', 'Start')}: {t(nx.title)}</LinkButton>}
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card><h2 className="mb-1 font-extrabold">{x('শেখার লক্ষ্য', 'Learning objectives')}</h2><ul className="list-inside list-disc space-y-1">{track.objectives.map((o, i) => <li key={i}>{t(o)}</li>)}</ul></Card>
        <Card><h2 className="mb-1 font-extrabold">{x('শেষে যা পারবে', 'What you can do at the end')}</h2><p>{t(track.outcome)}</p></Card>
      </div>

      {mods.map((m, mi) => {
        const ls = lessonsOfModule(m.id);
        const ms = moduleStats(p, m.id);
        const test = ASSESSMENTS.find((a) => a.moduleId === m.id);
        return (
          <section key={m.id} aria-labelledby={m.id}>
            <Card>
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="indigo">{x('Module', 'Module')} {mi + 1}</Pill>
                <h2 id={m.id} className="text-lg font-extrabold">{t(m.title)}</h2>
                {m.comingSoon && <Pill tone="gray"><Clock size={12} /> {x('শিগগিরই আসছে', 'Coming soon')}</Pill>}
                {ms.complete && <Pill tone="green"><CheckCircle2 size={12} /> {x('সম্পন্ন', 'Complete')}</Pill>}
              </div>
              {ls.length > 0 && <div className="mt-2 max-w-sm"><ProgressBar value={ms.total ? ms.done / ms.total : 0} tone="green" label={t(m.title)} /></div>}
              <p className="mt-2 text-sm text-indigo-900/80"><b>{x('বিষয়সূচি', 'Topics')}:</b> {m.topics.join(' · ')}</p>
              {ls.length === 0 && (
                <div className="mt-2">
                  <Note tone="amber">{m.comingSoon ? x('এই module-এ আলাদা পাঠ নেই — প্রতিটি পাঠের project এবং Project Gallery-তে এগুলো করতে পারো। পূর্ণ portfolio guide শিগগিরই আসছে।', 'This module has no separate lessons yet — you can do these through the project in each lesson and the Project Gallery. A full portfolio guide is coming soon.') : x('এই module-এর পাঠ শিগগিরই আসছে।', 'Lessons for this module are coming soon.')}</Note>
                  {m.comingSoon && <LinkButton to="/projects" tone="ghost" className="mt-2">{x('Project Gallery', 'Project Gallery')}</LinkButton>}
                </div>
              )}
              <ul className="mt-3 grid gap-2 md:grid-cols-2">
                {ls.map((l) => {
                  const st = lessonState(p, l);
                  const stars = p.lessons[l.id]?.stars ?? 0;
                  return (
                    <li key={l.id}>
                      <Link to={`/lesson/${l.id}`} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-indigo-100 transition hover:bg-indigo-50 min-h-14">
                        {st === 'done' ? <CheckCircle2 className="shrink-0 text-green-600" aria-label="done" /> : st === 'started' ? <CircleDot className="shrink-0 text-orange-500" aria-label="in progress" /> : <Circle className="shrink-0 text-indigo-300" aria-label="new" />}
                        <span className="flex-1"><b className="block">{t(l.title)}</b><span className="text-xs text-indigo-900/70">≈ {l.estimatedMinutes} {x('মিনিট', 'min')} · {l.activities.length} activity</span></span>
                        {st === 'done' && <Stars n={stars} size={14} />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {test && ls.length > 0 && <Link to={`/assessment/${test.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-indigo-700 underline">{x('Module test দাও (ইচ্ছামতো)', 'Take the module test (optional)')}</Link>}
            </Card>
          </section>
        );
      })}
      <div className="flex flex-wrap gap-2">
        <LinkButton to={`/assessment/diag-${track.id}`} tone="ghost">{x('শুরুর diagnostic', 'Starting diagnostic')}</LinkButton>
        <LinkButton to={`/assessment/final-${track.id}`} tone="ghost">{x('চূড়ান্ত পরীক্ষা', 'Final assessment')}</LinkButton>
      </div>
    </div>
  );
}
