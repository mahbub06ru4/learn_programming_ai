import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ExternalLink, Target, Trophy } from 'lucide-react';
import { LESSONS, lessonById, moduleById, trackById } from '@/curriculum';
import { ActivityRunner } from '@/components/activities/ActivityRunner';
import { Button, Card, LinkButton, Note, Pill, ProgressBar, Stars, TRACK_COLORS } from '@/components/common/ui';
import { QuizRunner } from '@/components/common/Quiz';
import { Speak } from '@/components/common/Speak';
import { audioKey } from '@/curriculum/audio-manifest';
import { prepare, type Graded } from '@/engines/assessment/engine';
import { useI18n } from '@/hooks/useI18n';
import { actions, useAll } from '@/store/progress';
import { lessonState } from '@/utils/info';
import type { Lesson } from '@/types';

type Tab = 'learn' | 'practice' | 'project' | 'check' | 'done';

export default function LessonPlayer() {
  const { id = '' } = useParams();
  const lesson = lessonById(id);
  if (!lesson) return <NotFoundLesson />;
  return <Player key={lesson.id} lesson={lesson} />;
}

function NotFoundLesson() {
  const { x } = useI18n();
  return <Card><h1 className="text-xl font-bold">{x('এই পাঠটি পাওয়া যায়নি', 'Lesson not found')}</h1><LinkButton to="/paths" className="mt-3">{x('শেখার পথ দেখো', 'See learning paths')}</LinkButton></Card>;
}

function Player({ lesson }: { lesson: Lesson }) {
  const { x, t } = useI18n();
  const all = useAll();
  const track = trackById(lesson.trackId);
  const mod = moduleById(lesson.moduleId);
  const col = TRACK_COLORS[track.color];
  const [tab, setTab] = useState<Tab>('learn');
  const young = lesson.trackId === 'little-thinkers';
  const rec = all.lessons[lesson.id];
  const start = useRef(Date.now());

  useEffect(() => {
    actions.openLesson(lesson.id);
    const s = start.current;
    return () => actions.addPracticeTime(lesson.id, Date.now() - s);
  }, [lesson.id]);

  const solvedCount = lesson.activities.filter((a) => all.activities[a.id]?.solved).length;
  const doneCount = lesson.activities.filter((a) => all.activities[a.id]?.solved || all.activities[a.id]?.reviewed).length;
  const quizDone = (rec?.quizAttempts ?? 0) > 0;
  const projectDone = !!rec?.projectDone;
  const completed = !!rec?.completed;

  useEffect(() => { actions.tryCompleteLesson(lesson.id); }, [lesson.id, doneCount, quizDone]);

  // in-app project completes automatically when its activity is solved
  const pAct = lesson.project.kind === 'in-app' ? lesson.project.activityId : undefined;
  const pSolved = pAct ? !!all.activities[pAct]?.solved : false;
  useEffect(() => { if (pAct && pSolved && !projectDone) actions.confirmLessonProject(lesson.id); }, [pAct, pSolved, projectDone, lesson.id]);

  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  const prev = LESSONS.slice(0, idx).reverse().find((l) => l.trackId === lesson.trackId);
  const next = LESSONS.slice(idx + 1).find((l) => l.trackId === lesson.trackId);
  const prevDone = !prev || !!all.lessons[prev.id]?.completed;

  const tabs: { id: Tab; label: string; done: boolean }[] = [
    { id: 'learn', label: x('শিখি', 'Learn'), done: (rec?.opened ?? 0) > 0 && tab !== 'learn' },
    { id: 'practice', label: x('অনুশীলন', 'Practice'), done: doneCount === lesson.activities.length },
    { id: 'project', label: x('Project', 'Project'), done: projectDone },
    { id: 'check', label: x('যাচাই', 'Check'), done: quizDone },
    { id: 'done', label: x('শেষ', 'Finish'), done: completed },
  ];
  const order = tabs.map((q) => q.id);
  const go = (d: -1 | 1) => { const n = order[order.indexOf(tab) + d]; if (n) { setTab(n); window.scrollTo({ top: 0, behavior: 'smooth' }); } };

  return (
    <div className={young ? 'text-lg' : ''}>
      <nav aria-label="breadcrumb" className="mb-2 text-sm"><Link to={`/track/${track.id}`} className="font-semibold text-indigo-700 underline">{track.emoji} {t(track.name)}</Link>{mod && <> › <span>{t(mod.title)}</span></>}</nav>
      <header className={`mb-4 rounded-2xl p-4 ring-1 ${col.bg} ${col.ring}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="gray">{lesson.id.toUpperCase()}</Pill><Pill tone="indigo">{x('বয়স', 'Age')} {lesson.ageRange}</Pill><Pill tone="orange">{x(lesson.difficulty === 'easy' ? 'সহজ' : lesson.difficulty === 'medium' ? 'মাঝারি' : 'উন্নত', lesson.difficulty)}</Pill><Pill tone="blue">≈ {lesson.estimatedMinutes} {x('মিনিট', 'min')}</Pill>
          {completed && <Stars n={rec?.stars ?? 0} />}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-indigo-950 sm:text-3xl">{t(lesson.title)}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2"><Speak text={t(lesson.title)} audioKey={audioKey(lesson.id, 'title')} always={young} label={t(lesson.title)} /></div>
      </header>

      {!prevDone && prev && (
        <div className="mb-3"><Note tone="amber">{x(`পরামর্শ: আগে “${t(prev.title)}” পাঠটি শেষ করলে এটি সহজ হবে। তবে চাইলে এখনই শুরু করতে পারো।`, `Tip: finishing “${t(prev.title)}” first makes this easier. But you can start now if you like.`)} <Link to={`/lesson/${prev.id}`} className="font-bold underline">{x('আগের পাঠে যাও', 'Go to previous lesson')}</Link></Note></div>
      )}

      <div role="tablist" aria-label={x('পাঠের ধাপ', 'Lesson steps')} className="sticky top-14 z-30 mb-4 flex gap-1 overflow-x-auto rounded-2xl bg-white/95 p-1.5 shadow-sm ring-1 ring-indigo-100 backdrop-blur">
        {tabs.map((q) => (
          <button key={q.id} role="tab" type="button" aria-selected={tab === q.id} onClick={() => setTab(q.id)} className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold min-h-11 ${tab === q.id ? 'bg-indigo-700 text-white' : 'text-indigo-900 hover:bg-indigo-50'}`}>
            {q.done && <CheckCircle2 size={14} className={tab === q.id ? 'text-white' : 'text-green-600'} aria-label="done" />}{q.label}
          </button>
        ))}
      </div>

      {tab === 'learn' && <LearnTab lesson={lesson} young={young} />}
      {tab === 'practice' && <PracticeTab lesson={lesson} solved={solvedCount} young={young} />}
      {tab === 'project' && <ProjectTab lesson={lesson} onGoPractice={() => setTab('practice')} />}
      {tab === 'check' && <CheckTab lesson={lesson} />}
      {tab === 'done' && <DoneTab lesson={lesson} next={next?.id} young={young} />}

      <div className="mt-6 flex justify-between gap-2">
        <Button tone="ghost" onClick={() => go(-1)} disabled={tab === 'learn'}><ArrowLeft size={16} /> {x('আগে', 'Back')}</Button>
        <Button onClick={() => go(1)} disabled={tab === 'done'}>{x('এরপর', 'Next')} <ArrowRight size={16} /></Button>
      </div>
    </div>
  );
}

/* ------------------------------ Learn ------------------------------ */
function LearnTab({ lesson, young }: { lesson: Lesson; young: boolean }) {
  const { x, t } = useI18n();
  const [frame, setFrame] = useState(0);
  const f = lesson.demo[frame];
  return (
    <div className="space-y-4">
      <Card><h2 className="mb-2 flex items-center gap-2 font-extrabold"><Target size={18} aria-hidden /> {x('এই পাঠে যা শিখব', 'What I will learn')}</h2><ul className="list-inside list-disc space-y-1">{lesson.objectives.map((o, i) => <li key={i}>{t(o)}</li>)}</ul></Card>
      <Card><h2 className="mb-1 font-extrabold">🤔 {x('কেন এটা জরুরি?', 'Why does this matter?')}</h2><p>{t(lesson.why)}</p></Card>
      <Card>
        <div className="mb-1 flex flex-wrap items-center gap-2"><h2 className="font-extrabold">📖 {x('ব্যাখ্যা', 'Explanation')}</h2><Speak text={t(lesson.explain)} audioKey={audioKey(lesson.id, 'explain')} always={young} label={x('ব্যাখ্যা', 'Explanation')} /></div>
        <p className="leading-relaxed">{t(lesson.explain)}</p>
        <div className="mt-3 rounded-xl bg-indigo-50 p-3 ring-1 ring-indigo-100"><b>{x('English definition', 'Technical definition')}:</b> <span lang="en">{lesson.definition}</span></div>
      </Card>
      <Card>
        <div className="mb-1 flex flex-wrap items-center gap-2"><h2 className="font-extrabold">🌍 {x('বাস্তব জীবনের উদাহরণ', 'A real-life example')}</h2><Speak text={t(lesson.realLife)} audioKey={audioKey(lesson.id, 'realLife')} always={young} label={x('উদাহরণ', 'Example')} /></div>
        <p>{t(lesson.realLife)}</p>
      </Card>
      <Card>
        <h2 className="mb-2 font-extrabold">🎬 {x('ছবি দেখে বুঝি', 'See it step by step')}</h2>
        <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-orange-50 p-4 text-center ring-1 ring-indigo-100" aria-live="polite">
          <div className="text-5xl sm:text-6xl" aria-hidden>{f.visual}</div>
          <p className="mt-2 font-semibold">{t(f.caption)}</p>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Button tone="ghost" onClick={() => setFrame((n) => Math.max(0, n - 1))} disabled={frame === 0}><ArrowLeft size={16} /> {x('আগের', 'Previous')}</Button>
          <span className="text-sm font-bold">{frame + 1} / {lesson.demo.length}</span>
          <Button tone="ghost" onClick={() => setFrame((n) => Math.min(lesson.demo.length - 1, n + 1))} disabled={frame === lesson.demo.length - 1}>{x('পরের', 'Next')} <ArrowRight size={16} /></Button>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------ Practice ------------------------------ */
function PracticeTab({ lesson, solved, young }: { lesson: Lesson; solved: number; young: boolean }) {
  const { x } = useI18n();
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center gap-3"><ProgressBar value={solved / lesson.activities.length} tone="green" label="practice" /><span className="shrink-0 font-bold">{solved}/{lesson.activities.length}</span></div>
        <p className="mt-1 text-sm text-indigo-900/80">{x('ভুল হলেও ঠিক আছে — ইঙ্গিত নাও, আবার চেষ্টা করো। নিজে সমাধান করলে mastery-র প্রমাণ জমে।', 'Mistakes are fine — use hints and try again. Solving things yourself builds real mastery.')}</p>
      </Card>
      {lesson.activities.map((a) => <ActivityRunner key={a.id} activity={a} speak={young} />)}
    </div>
  );
}

/* ------------------------------ Project ------------------------------ */
function ProjectTab({ lesson, onGoPractice }: { lesson: Lesson; onGoPractice: () => void }) {
  const { x, t } = useI18n();
  const all = useAll();
  const p = lesson.project;
  const done = !!all.lessons[lesson.id]?.projectDone;
  const [checks, setChecks] = useState<boolean[]>(() => p.steps.map(() => false));
  const inApp = p.kind === 'in-app';
  const actSolved = p.activityId ? !!all.activities[p.activityId]?.solved : false;
  return (
    <Card>
      <h2 className="text-xl font-extrabold">🛠️ {t(p.title)}</h2>
      <p className="mt-1">{t(p.brief)}</p>
      <ol className="mt-3 space-y-2">
        {p.steps.map((s, i) => (
          <li key={i}>
            <label className="flex items-start gap-3 rounded-xl bg-indigo-50 p-2.5">
              <input type="checkbox" className="mt-1 h-5 w-5" checked={done || checks[i]} disabled={done || inApp} onChange={() => setChecks((c) => c.map((v, k) => (k === i ? !v : v)))} />
              <span>{t(s)}</span>
            </label>
          </li>
        ))}
      </ol>
      {inApp ? (
        <div className="mt-4">
          <Note tone={actSolved ? 'green' : 'blue'}>{actSolved ? x('✅ এই project “অনুশীলন” অংশের সংশ্লিষ্ট activity সমাধান করে সম্পন্ন হয়েছে।', '✅ This project is complete — you solved its activity in the Practice tab.') : x('এই project “অনুশীলন” অংশের একটি activity দিয়েই বানানো হয় — সেখানে গিয়ে সমাধান করো।', 'This project is built inside one of the Practice activities — go there and solve it.')}</Note>
          {!actSolved && <Button className="mt-2" onClick={onGoPractice}>{x('অনুশীলনে যাও', 'Go to Practice')} <ArrowRight size={16} /></Button>}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {p.link && <Note>{x('এই project অন্য একটি official সাইটে বানাতে হয়। বড়দের সাথে নিয়ে খোলো; এখানে সেটি embed করা হয়নি।', 'This project is built on another official site. Open it with a grown-up; it is not embedded here.')} <a href={p.link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold underline">{p.link.label}<ExternalLink size={14} /></a></Note>}
          {done ? <Note tone="green">✅ {x('project সম্পন্ন! দারুণ কাজ।', 'Project done! Great work.')}</Note> : <Button tone="leaf" onClick={() => actions.confirmLessonProject(lesson.id)} disabled={!checks.every(Boolean)}><Check size={16} /> {x('আমি project শেষ করেছি', 'I finished my project')}</Button>}
          {!done && !checks.every(Boolean) && <p className="text-sm text-indigo-900/70">{x('সব ধাপে টিক দিলে বোতামটি চালু হবে। (এই project তুমি নিজে যাচাই করো — app এটি যাচাই করতে পারে না।)', 'Tick every step to enable the button. (You check this project yourself — the app cannot check it for you.)')}</p>}
        </div>
      )}
    </Card>
  );
}

/* ------------------------------ Check (quiz) ------------------------------ */
function CheckTab({ lesson }: { lesson: Lesson }) {
  const { x } = useI18n();
  const best = useAll().lessons[lesson.id]?.quizBest ?? 0;
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const [result, setResult] = useState<Graded | null>(null);
  const prepared = useMemo(() => prepare(lesson.quiz, lesson.quiz.length, seed), [lesson.quiz, seed]);
  function fin(g: Graded) {
    const wrongSkills = g.wrong.map((qid) => lesson.quiz.find((q) => q.id === qid)?.skill).filter(Boolean) as string[];
    actions.finishQuiz(lesson.id, g.correct, g.total, wrongSkills);
    setResult(g);
  }
  if (result) {
    return (
      <Card>
        <h2 className="text-xl font-extrabold">{x('ফল', 'Result')}: {result.correct}/{result.total}</h2>
        <p className="mt-1">{result.pct >= 1 ? x('নিখুঁত! 🌟', 'Perfect! 🌟') : result.pct >= 0.6 ? x('ভালো হয়েছে! 👍', 'Well done! 👍') : x('আরেকবার চেষ্টা করলে আরও ভালো হবে — ভুল থেকেই শেখা। 💪', 'Another try will go even better — mistakes teach us. 💪')}</p>
        <p className="mt-1 text-sm text-indigo-900/70">{x('এটি অনুশীলনের ফল — অফিসিয়াল গ্রেড নয়।', 'This is practice feedback — not an official grade.')}</p>
        <div className="mt-3 flex gap-2"><Button tone="ghost" onClick={() => { setResult(null); setSeed(Math.floor(Math.random() * 1e9)); }}>{x('আবার করি', 'Retry')}</Button></div>
      </Card>
    );
  }
  return (
    <Card>
      <h2 className="mb-1 text-xl font-extrabold">✅ {x('জ্ঞান যাচাই', 'Knowledge check')}</h2>
      {best > 0 && <p className="mb-2 text-sm">{x('তোমার সেরা ফল', 'Your best')}: {Math.round(best * 100)}%</p>}
      <QuizRunner key={seed} prepared={prepared} feedback onFinish={fin} />
    </Card>
  );
}

/* ------------------------------ Done ------------------------------ */
function DoneTab({ lesson, next, young }: { lesson: Lesson; next?: string; young: boolean }) {
  const { x, t } = useI18n();
  const all = useAll();
  const rec = all.lessons[lesson.id];
  const state = lessonState(all, lesson);
  const missing: string[] = [];
  const unfinished = lesson.activities.filter((a) => !(all.activities[a.id]?.solved || all.activities[a.id]?.reviewed));
  if (unfinished.length) missing.push(x(`${unfinished.length}টি activity বাকি`, `${unfinished.length} activity left`));
  if (!rec || rec.quizAttempts < 1) missing.push(x('জ্ঞান যাচাই বাকি', 'knowledge check not taken yet'));
  const summaryText = lesson.summary.map((s) => t(s)).join('. ');
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-extrabold">📝 {x('সারসংক্ষেপ', 'Summary')}</h2><Speak text={summaryText} audioKey={audioKey(lesson.id, 'summary')} always={young} label={x('সারসংক্ষেপ', 'Summary')} /></div>
        <ul className="mt-2 list-inside list-disc space-y-1">{lesson.summary.map((s, i) => <li key={i}>{t(s)}</li>)}</ul>
      </Card>
      <Card className={rec?.completed ? 'bg-gradient-to-br from-amber-50 to-green-50' : ''}>
        {rec?.completed ? (
          <div className="text-center pop">
            <Trophy size={44} className="mx-auto text-amber-500" aria-hidden />
            <h2 className="mt-1 text-2xl font-extrabold">{x('পাঠ সম্পূর্ণ!', 'Lesson complete!')}</h2>
            <div className="mt-1"><Stars n={rec.stars} size={30} /></div>
            <p className="mt-1 text-sm text-indigo-900/80">{x('তারা: ১ = পাঠ শেষ, ২ = quiz ≥ ৮০%, ৩ = সব activity নিজে সমাধান।', 'Stars: 1 = lesson finished, 2 = quiz ≥ 80%, 3 = every activity solved by yourself.')}</p>
          </div>
        ) : (
          <div>
            <h2 className="text-lg font-extrabold">{x('প্রায় শেষ!', 'Almost there!')} ({state === 'new' ? x('শুরু হয়নি', 'not started') : x('চলছে', 'in progress')})</h2>
            <p className="mt-1">{x('পাঠ সম্পূর্ণ করতে বাকি আছে:', 'To complete this lesson you still need:')} <b>{missing.join(', ') || '—'}</b></p>
          </div>
        )}
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {next && <LinkButton to={`/lesson/${next}`} tone="sun">{x('পরের পাঠ', 'Next lesson')} <ArrowRight size={16} /></LinkButton>}
          <LinkButton to={`/track/${lesson.trackId}`} tone="ghost">{x('পথে ফিরে যাও', 'Back to the path')}</LinkButton>
        </div>
      </Card>
    </div>
  );
}
