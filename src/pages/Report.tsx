import { Printer } from 'lucide-react';
import { BADGES, evidenceCount, skillEvidence } from '@/engines/progress/mastery';
import { LESSONS, PROJECTS, SKILLS, TRACKS, ASSESSMENTS } from '@/curriculum';
import { Button, Card, PageTitle, Pill, ProgressBar } from '@/components/common/ui';
import { levelFromXp } from '@/engines/progress/state';
import { useI18n } from '@/hooks/useI18n';
import { useAll } from '@/store/progress';
import { fmtMinutes, trackStats } from '@/utils/info';

export function useReportData() {
  const p = useAll();
  const evidence = skillEvidence(p, LESSONS, PROJECTS);
  const rows = SKILLS.filter((s) => evidence[s.id]).map((s) => ({ skill: s, ev: evidence[s.id], n: evidenceCount(evidence[s.id]) }));
  const solved = Object.values(p.activities).filter((a) => a.solved).length;
  const lessonsDone = LESSONS.filter((l) => p.lessons[l.id]?.completed).length;
  const projectsDone = LESSONS.filter((l) => p.lessons[l.id]?.projectDone).length + PROJECTS.filter((x) => p.projects[x.id]?.done).length;
  return { p, rows, solved, lessonsDone, projectsDone };
}

const Dot = ({ on, label }: { on: boolean; label: string }) => <span role="img" aria-label={`${label}: ${on ? 'yes' : 'no'}`} className={`inline-block h-4 w-4 rounded-full ${on ? 'bg-green-500' : 'bg-gray-200'}`} />;

export default function ReportPage() {
  const { x, t, lang } = useI18n();
  const { p, rows, solved, lessonsDone, projectsDone } = useReportData();
  const lvl = levelFromXp(p.xp);
  const stat = (label: string, v: string | number) => <div className="rounded-xl bg-indigo-50 p-3 text-center ring-1 ring-indigo-100"><div className="text-2xl font-extrabold">{v}</div><div className="text-xs font-semibold text-indigo-900/80">{label}</div></div>;
  const mastered = rows.filter((r) => r.n === 4).length;
  const earned = BADGES.filter((b) => p.badges[b.id]);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <PageTitle emoji="📊" title={x('Progress রিপোর্ট', 'Progress report')} subtitle={x('এই রিপোর্ট শুধু এই ডিভাইসের তথ্য থেকে তৈরি। এটি আনুষ্ঠানিক সনদ নয়।', 'Built only from this device’s data. It is not an official certificate.')} />
        <Button tone="ghost" className="no-print" onClick={() => window.print()}><Printer size={16} /> {x('প্রিন্ট / PDF', 'Print / save as PDF')}</Button>
      </div>
      <p className="hidden text-sm print:block">SkillDev Academy — {new Date().toLocaleDateString()}</p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {stat('Level', lvl.level)}
        {stat('XP', p.xp)}
        {stat(x('পাঠ শেষ', 'Lessons done'), `${lessonsDone}/${LESSONS.length}`)}
        {stat(x('Activity সমাধান', 'Activities solved'), solved)}
        {stat(x('Project', 'Projects'), projectsDone)}
        {stat(x('অনুশীলন (মিনিট)', 'Practice (min)'), fmtMinutes(p.practiceMs))}
      </div>

      <Card>
        <h2 className="mb-2 font-extrabold">{x('Track অনুযায়ী', 'By track')}</h2>
        <ul className="space-y-3">
          {TRACKS.map((tr) => { const s = trackStats(p, tr.id); return <li key={tr.id}><div className="flex justify-between text-sm"><span>{tr.emoji} {t(tr.name)}</span><b>{s.done}/{s.total} · ⭐ {s.stars}/{s.maxStars}</b></div><ProgressBar value={s.ratio} tone="green" label={t(tr.name)} /></li>; })}
        </ul>
      </Card>

      <Card>
        <h2 className="font-extrabold">{x('দক্ষতা (Mastery)', 'Skill mastery')} <Pill tone="green">{mastered}/{rows.length} {x('পূর্ণ', 'mastered')}</Pill></h2>
        <p className="mb-2 text-sm text-indigo-900/80">{x('একটি দক্ষতা “আয়ত্ত” ধরা হয় চারটি প্রমাণ থাকলে: ধারণা (quiz ≥৬০%), অনুশীলন, নিজে করা challenge ও project। শুধু MCQ দিয়ে হয় না।', 'A skill counts as mastered only with four kinds of evidence: concept (quiz ≥60%), practice, an independent challenge and a project. Multiple-choice alone is never enough.')}</p>
        {rows.length === 0 ? <p className="text-sm">{x('এখনো কোনো দক্ষতার প্রমাণ নেই।', 'No skill evidence yet.')}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-indigo-100"><th className="py-1.5 pr-2">{x('দক্ষতা', 'Skill')}</th><th className="px-2">{x('ধারণা', 'Concept')}</th><th className="px-2">{x('অনুশীলন', 'Practice')}</th><th className="px-2">{x('নিজে', 'Independent')}</th><th className="px-2">Project</th><th className="px-2">{x('অবস্থা', 'Status')}</th></tr></thead>
              <tbody>
                {rows.map(({ skill, ev, n }) => (
                  <tr key={skill.id} className="border-b border-indigo-50">
                    <td className="py-1.5 pr-2 font-semibold">{skill.label[lang]}</td>
                    <td className="px-2"><Dot on={ev.concept} label="concept" /></td><td className="px-2"><Dot on={ev.practical} label="practice" /></td><td className="px-2"><Dot on={ev.independent} label="independent" /></td><td className="px-2"><Dot on={ev.project} label="project" /></td>
                    <td className="px-2">{n === 4 ? <Pill tone="green">{x('আয়ত্ত', 'Mastered')}</Pill> : n === 0 ? <Pill tone="gray">{x('শুরু হয়নি', 'Not started')}</Pill> : <Pill tone="orange">{n}/4</Pill>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-2 font-extrabold">{x('Assessment-এর ইতিহাস', 'Assessment history')}</h2>
        {p.assessments.length === 0 ? <p className="text-sm">{x('এখনো দেওয়া হয়নি।', 'None taken yet.')}</p> : (
          <ul className="space-y-1 text-sm">
            {[...p.assessments].reverse().slice(0, 12).map((a, i) => {
              const def = ASSESSMENTS.find((d) => d.id === a.id);
              return <li key={i} className="flex flex-wrap justify-between gap-2"><span>{def ? t(def.title) : a.id}</span><span><b>{a.score}/{a.total}</b> <span className="text-indigo-900/70">· {new Date(a.at).toLocaleDateString()}</span></span></li>;
            })}
          </ul>
        )}
        <p className="mt-2 text-xs text-indigo-900/70">{x('এই স্কোর অনুশীলনের অনুমান মাত্র।', 'These scores are practice estimates only.')}</p>
      </Card>

      <Card>
        <h2 className="mb-2 font-extrabold">{x('Badge', 'Badges')} ({earned.length}/{BADGES.length})</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {BADGES.map((b) => <li key={b.id} className={`rounded-xl p-2.5 text-sm ring-1 ${p.badges[b.id] ? 'bg-amber-50 ring-amber-200' : 'bg-gray-50 opacity-70 ring-gray-200'}`}><span aria-hidden>{b.emoji}</span> <b>{b.name[lang]}</b><br /><span className="text-xs">{b.description[lang]}</span></li>)}
        </ul>
      </Card>
    </div>
  );
}
