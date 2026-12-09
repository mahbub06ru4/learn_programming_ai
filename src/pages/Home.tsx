import { Link } from 'react-router-dom';
import { ArrowRight, Bug, Bot, Brain, Globe, Puzzle, Repeat, Sparkles, ShieldCheck, WifiOff, Languages } from 'lucide-react';
import { TRACKS, STATS } from '@/curriculum';
import { Card, LinkButton, Pill, ProgressBar, TRACK_COLORS } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';
import { useAll } from '@/store/progress';
import { lastLesson, trackStats } from '@/utils/info';

export default function HomePage() {
  const { x, t } = useI18n();
  const p = useAll();
  const cont = lastLesson(p);
  const stats = STATS();
  const experiences = [
    { to: '/lesson/lt-07', icon: Bot, title: x('Robot Maze Challenge', 'Robot Maze Challenge'), sub: x('Block দিয়ে robot-কে পথ দেখাও', 'Guide a robot with blocks'), tone: 'bg-orange-100 text-orange-900' },
    { to: '/lesson/je-05', icon: Repeat, title: x('Scratch-style Loop Challenge', 'Scratch-style Loop Challenge'), sub: x('Repeat দিয়ে ছোট প্রোগ্রাম', 'Shorter programs with repeat'), tone: 'bg-blue-100 text-blue-900' },
    { to: '/lesson/yc-12', icon: Puzzle, title: x('Python Number Guessing Game', 'Python Number Guessing Game'), sub: x('সত্যিকারের Python — তোমার browser-এই', 'Real Python — in your browser'), tone: 'bg-purple-100 text-purple-900' },
    { to: '/lesson/yc-05', icon: Globe, title: x('Build Your First Website', 'Build Your First Website'), sub: x('HTML/CSS লিখে সাথে সাথে preview', 'Write HTML/CSS and see it live'), tone: 'bg-green-100 text-green-900' },
    { to: '/lesson/fi-08', icon: Brain, title: x('AI Classification Simulator', 'AI Classification Simulator'), sub: x('উদাহরণ দিয়ে AI-কে শেখাও', 'Teach an AI with examples'), tone: 'bg-indigo-100 text-indigo-900' },
    { to: '/lesson/je-10', icon: Bug, title: x('Debugging Detective', 'Debugging Detective'), sub: x('Bug খুঁজে বের করো', 'Hunt down the bugs'), tone: 'bg-red-100 text-red-900' },
  ];
  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-600 p-6 text-white shadow-lg sm:p-10">
        <Pill tone="orange"><Sparkles size={12} /> {x('৫–১৬ বছরের জন্য', 'For ages 5–16')}</Pill>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">{x('ভাবো। বানাও।', 'Think. Create.')} <span className="text-orange-300">{x('কোড করো।', 'Code.')}</span></h1>
        <p className="mt-3 max-w-2xl text-lg text-indigo-100">{x('খেলতে খেলতে coding, computational thinking আর AI শেখো — বাংলায়, বিনামূল্যে, অ্যাকাউন্ট ছাড়াই।', 'Learn coding, computational thinking and AI by playing — in Bangla, free, with no account.')}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {cont ? <LinkButton to={`/lesson/${cont.id}`} tone="sun">{x('যেখানে থেমেছিলে', 'Continue')}: {t(cont.title)} <ArrowRight size={16} /></LinkButton> : <LinkButton to="/paths" tone="sun">{x('শুরু করো', 'Start learning')} <ArrowRight size={16} /></LinkButton>}
          <LinkButton to="/playground" tone="ghost">{x('Playground', 'Open the playground')}</LinkButton>
          <LinkButton to="/assessments" tone="ghost">{x('কোথা থেকে শুরু? (Placement)', 'Where do I start? (Placement)')}</LinkButton>
        </div>
      </section>

      <section aria-labelledby="tracks">
        <h2 id="tracks" className="mb-3 text-2xl font-extrabold">{x('তোমার শেখার পথ বেছে নাও', 'Choose your learning path')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRACKS.map((tr) => {
            const c = TRACK_COLORS[tr.color];
            const s = trackStats(p, tr.id);
            return (
              <Link key={tr.id} to={`/track/${tr.id}`} className={`group rounded-2xl p-4 ring-2 transition hover:-translate-y-0.5 hover:shadow-md ${c.bg} ${c.ring}`}>
                <div className="text-4xl" aria-hidden>{tr.emoji}</div>
                <h3 className={`mt-1 text-lg font-extrabold ${c.text}`}>{t(tr.name)}</h3>
                <p className="text-sm font-semibold">{x('বয়স', 'Ages')} {tr.ageRange}</p>
                <p className="mt-1 text-sm">{t(tr.tagline)}</p>
                <div className="mt-3"><ProgressBar value={s.ratio} tone="green" label={t(tr.name)} /></div>
                <p className="mt-1 text-xs font-semibold">{s.done}/{s.total} {x('পাঠ', 'lessons')}</p>
              </Link>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-indigo-900/70">{x('বয়স শুধু পরামর্শ — যেকোনো track-এ যেতে পারো।', 'Ages are only a suggestion — you can open any track.')}</p>
      </section>

      <section aria-labelledby="exp">
        <h2 id="exp" className="mb-3 text-2xl font-extrabold">{x('ছয়টি মজার অভিজ্ঞতা', 'Six experiences to try')}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((e) => (
            <Link key={e.to} to={e.to} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-indigo-100 transition hover:shadow-md">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${e.tone}`}><e.icon aria-hidden /></span>
              <span><b className="block">{e.title}</b><span className="text-sm text-indigo-900/80">{e.sub}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Card><ShieldCheck className="text-green-700" aria-hidden /><h3 className="mt-1 font-extrabold">{x('নিরাপদ ও ব্যক্তিগত', 'Safe and private')}</h3><p className="text-sm">{x('কোনো অ্যাকাউন্ট, বিজ্ঞাপন বা tracker নেই। অগ্রগতি শুধু তোমার ডিভাইসে থাকে।', 'No accounts, ads or trackers. Progress stays on your device.')}</p></Card>
        <Card><WifiOff className="text-indigo-700" aria-hidden /><h3 className="mt-1 font-extrabold">{x('সার্ভার ছাড়াই চলে', 'Runs without a server')}</h3><p className="text-sm">{x('Python, SQL ও web preview সবই তোমার browser-এ চলে। প্রথমবার লোড হওয়ার পর ধীর ইন্টারনেটেও কাজ করে।', 'Python, SQL and the web preview all run in your browser, so it works well even on slow internet after the first load.')}</p></Card>
        <Card><Languages className="text-orange-600" aria-hidden /><h3 className="mt-1 font-extrabold">{x('বাংলা + English', 'Bangla + English')}</h3><p className="text-sm">{x('বাংলায় ব্যাখ্যা, technical শব্দ English-এ — এক ক্লিকে ভাষা বদল।', 'Explanations in Bangla with English technical terms — switch language in one tap.')}</p></Card>
      </section>

      <p className="text-center text-sm text-indigo-900/70">{x(`এখন আছে: ${stats.lessons}টি পাঠ • ${stats.activities}টি activity • ${stats.questions}টি প্রশ্ন • ${stats.projects}টি project`, `Right now: ${stats.lessons} lessons • ${stats.activities} activities • ${stats.questions} questions • ${stats.projects} projects`)}</p>
    </div>
  );
}
