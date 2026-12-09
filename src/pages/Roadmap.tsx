import { Link } from 'react-router-dom';
import { CheckCircle2, CircleDot, Lock, Clock } from 'lucide-react';
import { MODULES, TRACKS, lessonsOfModule } from '@/curriculum';
import { Card, Note, PageTitle, Pill, ProgressBar, TRACK_COLORS } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';
import { actions, useAll } from '@/store/progress';
import { moduleStats } from '@/utils/info';

export default function RoadmapPage() {
  const { x, t } = useI18n();
  const p = useAll();
  return (
    <div>
      <PageTitle emoji="🗺️" title={x('Roadmap', 'Learning roadmap')} subtitle={x('প্রতিটি পথের module-গুলো ক্রমানুসারে। 🔒 মানে “পরে করা ভালো” — কিন্তু কোনো কিছুই আটকানো নয়, চাইলে যেকোনো module খুলতে পারো।', 'The modules of every path in order. 🔒 means “better later” — nothing is truly blocked, you can open any module.')} />
      <label className="mb-4 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-5 w-5" checked={p.prefs.openAll} onChange={(e) => actions.setPrefs({ openAll: e.target.checked })} /> {x('সব module খোলা দেখাও (🔒 লুকাও)', 'Show every module as open (hide 🔒)')}</label>
      <div className="space-y-8">
        {TRACKS.map((tr) => {
          const col = TRACK_COLORS[tr.color];
          const mods = MODULES.filter((m) => m.trackId === tr.id);
          let currentFound = false;
          return (
            <section key={tr.id} aria-labelledby={`r-${tr.id}`}>
              <h2 id={`r-${tr.id}`} className={`mb-2 flex items-center gap-2 text-xl font-extrabold ${col.text}`}><span aria-hidden>{tr.emoji}</span>{t(tr.name)} <Pill tone="gray">{tr.ageRange}</Pill></h2>
              <ol className="relative space-y-3 border-l-4 border-indigo-200 pl-5">
                {mods.map((m, i) => {
                  const ls = lessonsOfModule(m.id);
                  const ms = moduleStats(p, m.id);
                  const prevDone = i === 0 || moduleStats(p, mods[i - 1].id).complete || lessonsOfModule(mods[i - 1].id).length === 0;
                  const started = ls.some((l) => p.lessons[l.id]?.opened);
                  const state: 'done' | 'current' | 'soft' | 'soon' = m.comingSoon || ls.length === 0 ? 'soon' : ms.complete ? 'done' : !currentFound && (prevDone || started) ? 'current' : prevDone || started || p.prefs.openAll ? 'current' : 'soft';
                  if (state === 'current' && !currentFound) currentFound = true;
                  const Icon = state === 'done' ? CheckCircle2 : state === 'current' ? CircleDot : state === 'soon' ? Clock : Lock;
                  const iconColor = state === 'done' ? 'text-green-600' : state === 'current' ? 'text-orange-500' : 'text-gray-400';
                  return (
                    <li key={m.id} className="relative">
                      <span className="absolute -left-[2.15rem] top-3 grid h-6 w-6 place-items-center rounded-full bg-white"><Icon size={20} className={iconColor} aria-hidden /></span>
                      <Card className={state === 'soft' ? 'opacity-80' : ''}>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-extrabold">{t(m.title)}</h3>
                          {state === 'done' && <Pill tone="green">{x('সম্পন্ন', 'Done')}</Pill>}
                          {state === 'current' && <Pill tone="orange">{x('এখন করো', 'Do this now')}</Pill>}
                          {state === 'soft' && <Pill tone="gray">🔒 {x('পরে করা ভালো', 'Better later')}</Pill>}
                          {state === 'soon' && <Pill tone="gray">{x('শিগগিরই আসছে', 'Coming soon')}</Pill>}
                        </div>
                        {ls.length > 0 && <div className="mt-2 flex items-center gap-2"><div className="w-40"><ProgressBar value={ms.total ? ms.done / ms.total : 0} tone="green" label={t(m.title)} /></div><span className="text-xs font-semibold">{ms.done}/{ms.total}</span></div>}
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {ls.map((l) => <li key={l.id}><Link to={`/lesson/${l.id}`} className={`inline-block rounded-lg px-2.5 py-1 text-xs font-semibold min-h-8 ${p.lessons[l.id]?.completed ? 'bg-green-100 text-green-900' : 'bg-indigo-50 text-indigo-900 hover:bg-indigo-100'}`}>{t(l.title)}</Link></li>)}
                        </ul>
                        {state === 'soon' && <p className="mt-1 text-xs text-indigo-900/70">{x('এই module-এর পাঠ এখনো লেখা হয়নি।', 'Lessons for this module are not written yet.')}</p>}
                      </Card>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
      <div className="mt-6"><Note>{x('Roadmap-এ module-এর বিষয়সূচি দেখতে track পাতায় যাও।', 'Open a track page to see each module’s full topic list.')}</Note></div>
    </div>
  );
}
