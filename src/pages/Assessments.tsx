import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, XCircle } from 'lucide-react';
import type { AssessmentDef, TrackId } from '@/types';
import { ASSESSMENTS, TRACKS, activityById, assessmentById, poolFor, questionTrack, skillById, trackById } from '@/curriculum';
import { ActivityRunner } from '@/components/activities/ActivityRunner';
import { QuizRunner } from '@/components/common/Quiz';
import { Button, Card, LinkButton, Note, PageTitle, Pill, ProgressBar } from '@/components/common/ui';
import { prepare, repeatedMistakes, skillSummary, type Graded, type PreparedQuestion } from '@/engines/assessment/engine';
import { useI18n } from '@/hooks/useI18n';
import { actions, useAll } from '@/store/progress';

const TYPE_LABEL: Record<AssessmentDef['type'], [string, string]> = {
  placement: ['Placement', 'Placement'], diagnostic: ['Diagnostic', 'Diagnostic'], 'module-test': ['Module test', 'Module test'], final: ['Final', 'Final'], debugging: ['Debugging', 'Debugging'], practical: ['Practical', 'Practical'],
};

export function AssessmentCenter() {
  const { x, t, lang } = useI18n();
  const p = useAll();
  const best = (id: string) => p.assessments.filter((a) => a.id === id).reduce((m, a) => Math.max(m, a.total ? a.score / a.total : 0), -1);
  const sum = skillSummary(p.assessments);
  const strong = sum.filter((s) => s.total >= 2 && s.pct >= 0.8).slice(-4).reverse();
  const weak = sum.filter((s) => s.total >= 2 && s.pct < 0.6).slice(0, 4);
  const rep = repeatedMistakes(p.assessments).length;
  const row = (a: AssessmentDef) => {
    const b = best(a.id);
    return (
      <li key={a.id}>
        <Link to={`/assessment/${a.id}`} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-indigo-100 hover:bg-indigo-50 min-h-14">
          <ClipboardCheck className="shrink-0 text-indigo-600" aria-hidden />
          <span className="flex-1"><b className="block">{t(a.title)}</b><span className="text-xs text-indigo-900/70">{x(...TYPE_LABEL[a.type])} · {a.activityIds ? `${a.activityIds.length} ${x('টি কাজ', 'tasks')}` : `${a.questionCount} ${x('টি প্রশ্ন', 'questions')}`}</span></span>
          {b >= 0 && <Pill tone={b >= a.passMark ? 'green' : 'orange'}>{x('সেরা', 'Best')} {Math.round(b * 100)}%</Pill>}
        </Link>
      </li>
    );
  };
  const general = ASSESSMENTS.filter((a) => !a.trackId);
  return (
    <div className="space-y-6">
      <PageTitle emoji="📝" title={x('Assessment কেন্দ্র', 'Assessment centre')} subtitle={x('এগুলো নিজেকে জানার জন্য। ফলাফল “অনুশীলনের অনুমান” — কোনো সরকারি পরীক্ষা বা সনদ নয়। যতবার ইচ্ছা আবার দিতে পারো।', 'These help you know yourself. Results are practice feedback — not an official exam or certificate. Retake as often as you like.')} />
      <ul className="grid gap-2 md:grid-cols-2">{general.map(row)}</ul>
      {(strong.length > 0 || weak.length > 0) && (
        <Card>
          <h2 className="mb-2 font-extrabold">{x('এ পর্যন্ত ফলাফলের সারাংশ', 'Summary so far')}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div><p className="text-sm font-bold text-green-800">💪 {x('শক্তিশালী', 'Strengths')}</p><ul className="list-inside list-disc text-sm">{strong.map((s) => <li key={s.skill}>{skillById(s.skill)?.label[lang] ?? s.skill} ({Math.round(s.pct * 100)}%)</li>)}{!strong.length && <li>—</li>}</ul></div>
            <div><p className="text-sm font-bold text-orange-800">🎯 {x('আরও অনুশীলন', 'Needs practice')}</p><ul className="list-inside list-disc text-sm">{weak.map((s) => <li key={s.skill}>{skillById(s.skill)?.label[lang] ?? s.skill} ({Math.round(s.pct * 100)}%)</li>)}{!weak.length && <li>—</li>}</ul></div>
          </div>
          {rep > 0 && <p className="mt-2 text-sm">🔁 {x(`${rep}টি প্রশ্নে একাধিকবার ভুল হয়েছে — সেগুলো ফল পাতায় ‘ভুল’ তালিকায় দেখো।`, `${rep} question(s) were missed more than once — review them on the result screens.`)}</p>}
        </Card>
      )}
      {TRACKS.map((tr) => (
        <section key={tr.id} aria-labelledby={`as-${tr.id}`}>
          <h2 id={`as-${tr.id}`} className="mb-2 text-lg font-extrabold">{tr.emoji} {t(tr.name)}</h2>
          <ul className="grid gap-2 md:grid-cols-2">{ASSESSMENTS.filter((a) => a.trackId === tr.id).map(row)}</ul>
        </section>
      ))}
    </div>
  );
}

export function AssessmentRun() {
  const { id = '' } = useParams();
  const a = assessmentById(id);
  const { x } = useI18n();
  if (!a) return <Card><h1 className="font-bold">{x('Assessment পাওয়া যায়নি', 'Assessment not found')}</h1><LinkButton to="/assessments" className="mt-2">{x('সব assessment', 'All assessments')}</LinkButton></Card>;
  return a.activityIds ? <DebugRun key={a.id} a={a} /> : <QuizRun key={a.id} a={a} />;
}

function QuizRun({ a }: { a: AssessmentDef }) {
  const { x, t, lang } = useI18n();
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'intro' | 'run' | 'result'>('intro');
  const prepared = useMemo<PreparedQuestion[]>(() => prepare(poolFor(a), a.questionCount, Math.floor(Math.random() * 1e9) + round), [a, round]);
  const [g, setG] = useState<Graded | null>(null);
  const all = useAll();

  function finish(r: Graded) {
    setG(r);
    setPhase('result');
    const weak = Object.entries(r.bySkill).filter(([, [c, tt]]) => tt > 0 && c / tt < 0.5).map(([s]) => s);
    actions.recordAssessment({ id: a.id, at: Date.now(), score: r.correct, total: r.total, bySkill: r.bySkill, wrong: r.wrong }, weak);
  }

  if (prepared.length === 0) return <Card><Note tone="amber">{x('এই assessment-এর প্রশ্ন নেই।', 'This assessment has no questions.')}</Note></Card>;

  if (phase === 'intro') {
    return (
      <Card>
        <h1 className="text-2xl font-extrabold">{t(a.title)}</h1>
        <p className="mt-1">{t(a.description)}</p>
        <ul className="mt-3 list-inside list-disc text-sm">
          <li>{prepared.length} {x('টি প্রশ্ন', 'questions')}</li>
          <li>{x('সময়ের চাপ নেই', 'No timer')}</li>
          <li>{x('উত্তর শেষে একসাথে দেখাবে — প্রতি প্রশ্নে ঠিক/ভুল দেখাবে না।', 'Answers are revealed at the end, not after each question.')}</li>
          {a.passMark > 0 && <li>{x(`লক্ষ্য: ${Math.round(a.passMark * 100)}% বা বেশি (শুধু একটি লক্ষ্য)`, `Target: ${Math.round(a.passMark * 100)}% or more (just a goal)`)}</li>}
        </ul>
        <Button className="mt-4" tone="sun" onClick={() => setPhase('run')}>{x('শুরু করো', 'Start')}</Button>
      </Card>
    );
  }
  if (phase === 'run') return <Card><QuizRunner key={round} prepared={prepared} feedback={false} onFinish={finish} /></Card>;

  const r = g!;
  const wrongQs = prepared.filter((p) => r.wrong.includes(p.q.id));
  const skills = Object.entries(r.bySkill).map(([s, [c, tt]]) => ({ s, c, tt, pct: tt ? c / tt : 0 })).sort((p, q) => p.pct - q.pct);
  const rep = new Set(repeatedMistakes(all.assessments));
  const passed = a.passMark === 0 || r.pct >= a.passMark;
  const trackRows = a.type === 'placement' ? TRACKS.map((tr) => {
    const qs = prepared.filter((p) => questionTrack(p.q.id) === tr.id);
    const c = qs.filter((p) => !r.wrong.includes(p.q.id)).length;
    return { tr, c, n: qs.length, pct: qs.length ? c / qs.length : 1 };
  }) : [];
  const rec = trackRows.length ? (trackRows.find((row) => row.n > 0 && row.pct < 0.7) ?? trackRows[trackRows.length - 1]).tr : null;

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-extrabold">{t(a.title)}</h1>
        <p className="mt-2 text-4xl font-extrabold">{r.correct}/{r.total} <span className="text-xl text-indigo-900/70">({Math.round(r.pct * 100)}%)</span></p>
        <div className="mt-2 max-w-sm"><ProgressBar value={r.pct} tone={passed ? 'green' : 'orange'} label="score" /></div>
        <p className="mt-2 font-semibold">{a.passMark === 0 ? x('এটি শুধু তোমাকে জানার জন্য। 👍', 'This is only to help you know where you are. 👍') : passed ? x('লক্ষ্য পূরণ হয়েছে! 🎉', 'Target reached! 🎉') : x('লক্ষ্যের কাছাকাছি যাও — পাঠ আবার দেখে আবার চেষ্টা করো। 💪', 'Not at the target yet — revisit the lessons and try again. 💪')}</p>
        <p className="mt-1 text-xs text-indigo-900/70">{x('এটি অনুশীলনের অনুমান — আনুষ্ঠানিক গ্রেড নয়।', 'This is a practice estimate, not an official grade.')}</p>
      </Card>

      {rec && (
        <Card>
          <h2 className="font-extrabold">{x('পরামর্শ', 'Suggestion')}</h2>
          <ul className="my-2 space-y-1 text-sm">{trackRows.map((row) => <li key={row.tr.id}>{row.tr.emoji} {t(row.tr.name)}: <b>{row.c}/{row.n}</b></li>)}</ul>
          <p>{x('শুরু করার জন্য ভালো জায়গা:', 'A good place to start:')} <b>{rec.emoji} {t(trackById(rec.id as TrackId).name)}</b></p>
          <LinkButton to={`/track/${rec.id}`} className="mt-2" onClick={() => actions.setTrack(rec.id)}>{x('এই পথে যাই', 'Go to this path')}</LinkButton>
          <p className="mt-1 text-xs text-indigo-900/70">{x('এটি শুধু একটি পরামর্শ — যেকোনো পথ বেছে নিতে পারো।', 'Only a suggestion — pick any path you like.')}</p>
        </Card>
      )}

      <Card>
        <h2 className="mb-2 font-extrabold">{x('দক্ষতা অনুযায়ী ফল', 'Results by skill')}</h2>
        <ul className="space-y-2">
          {skills.map((s) => (
            <li key={s.s}><div className="flex justify-between text-sm"><span>{skillById(s.s)?.label[lang] ?? s.s}</span><b>{s.c}/{s.tt}</b></div><ProgressBar value={s.pct} tone={s.pct >= 0.7 ? 'green' : 'orange'} label={s.s} /></li>
          ))}
        </ul>
      </Card>

      {wrongQs.length > 0 && (
        <Card>
          <h2 className="mb-2 font-extrabold">{x('যেগুলো ভুল হয়েছে (ব্যাখ্যাসহ)', 'Questions to review (with explanations)')}</h2>
          <ul className="space-y-3">
            {wrongQs.map((p) => (
              <li key={p.q.id} className="rounded-xl bg-orange-50 p-3 ring-1 ring-orange-200">
                <p className="font-bold"><XCircle size={16} className="mr-1 inline text-red-600" />{t(p.q.prompt)} {rep.has(p.q.id) && <Pill tone="red">🔁 {x('আগেও ভুল', 'missed before')}</Pill>}</p>
                {p.q.code && <pre className="mt-1 overflow-x-auto rounded-lg bg-slate-900 p-2 font-mono text-xs text-slate-100">{p.q.code}</pre>}
                <p className="mt-1 text-sm"><CheckCircle2 size={14} className="mr-1 inline text-green-600" />{x('সঠিক উত্তর', 'Correct answer')}: <b>{t(p.q.options[p.q.answer])}</b></p>
                <p className="text-sm">💡 {t(p.q.explain)}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <div className="flex flex-wrap gap-2">
        <Button tone="sun" onClick={() => { setRound((n) => n + 1); setG(null); setPhase('run'); }}>{x('আবার দাও (নতুন প্রশ্ন)', 'Retake (fresh questions)')}</Button>
        <LinkButton to="/assessments" tone="ghost">{x('সব assessment', 'All assessments')}</LinkButton>
      </div>
    </div>
  );
}

function DebugRun({ a }: { a: AssessmentDef }) {
  const { x, t } = useI18n();
  const ids = a.activityIds ?? [];
  const acts = ids.map((i) => activityById(i)!).filter(Boolean);
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const n = Object.values(solved).filter(Boolean).length;
  function finish() {
    setDone(true);
    actions.recordAssessment({ id: a.id, at: Date.now(), score: n, total: acts.length, bySkill: { debugging: [n, acts.length] }, wrong: [] }, n / Math.max(1, acts.length) < 0.5 ? ['debugging'] : []);
  }
  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-extrabold">{t(a.title)}</h1>
        <p>{x('প্রতিটি bug খুঁজে ঠিক করো। সব শেষ হলে “ফল দেখো” চাপো। (সমাধান দেখে নিলে সেটি সমাধান হিসেবে গণ্য হয় না।)', 'Find and fix every bug, then press “See result”. (Looking at a solution does not count as solved.)')}</p>
        <p className="mt-1 font-bold">{n}/{acts.length} {x('সমাধান', 'solved')}</p>
      </Card>
      {acts.map((act) => <ActivityRunner key={act.id} activity={act} onSolved={() => setSolved((s) => ({ ...s, [act.id]: true }))} />)}
      {done ? (
        <Card><p className="text-xl font-extrabold">{n}/{acts.length} 🕵️</p><p className="text-sm text-indigo-900/70">{x('অনুশীলনের অনুমান — আনুষ্ঠানিক গ্রেড নয়।', 'Practice estimate, not an official grade.')}</p><LinkButton to="/assessments" className="mt-2">{x('সব assessment', 'All assessments')}</LinkButton></Card>
      ) : <Button tone="sun" onClick={finish}>{x('ফল দেখো', 'See result')}</Button>}
    </div>
  );
}
