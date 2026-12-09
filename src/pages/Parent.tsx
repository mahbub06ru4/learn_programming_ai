import { Link } from 'react-router-dom';
import { Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import { LESSONS, TRACKS, skillById } from '@/curriculum';
import { Card, LinkButton, PageTitle } from '@/components/common/ui';
import { skillSummary } from '@/engines/assessment/engine';
import { useI18n } from '@/hooks/useI18n';
import { useReportData } from './Report';
import { fmtMinutes, lastLesson, trackStats } from '@/utils/info';

export default function ParentPage() {
  const { x, t, lang } = useI18n();
  const { p, rows, solved, lessonsDone } = useReportData();
  const last = lastLesson(p);
  const mastered = rows.filter((r) => r.n === 4);
  const sum = skillSummary(p.assessments);
  const weak = sum.filter((s) => s.total >= 2 && s.pct < 0.6).slice(0, 3);
  const active = TRACKS.filter((tr) => trackStats(p, tr.id).done > 0 || LESSONS.some((l) => l.trackId === tr.id && p.lessons[l.id]?.opened));
  return (
    <div className="space-y-5">
      <PageTitle emoji="👨‍👩‍👧" title={x('অভিভাবকের জন্য', 'For parents and guardians')} subtitle={x('আপনার সন্তান কী শিখছে, কীভাবে সাহায্য করবেন এবং তার তথ্য কতটা নিরাপদ — সহজ ভাষায়।', 'What your child is learning, how you can help, and how their data is kept safe — in plain language.')} />

      <Card>
        <h2 className="mb-2 font-extrabold">{x('এক নজরে', 'At a glance')}</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>{x('এখন পর্যন্ত শেষ করা পাঠ', 'Lessons finished')}: <b>{lessonsDone}</b> / {LESSONS.length}</li>
          <li>{x('সমাধান করা activity', 'Activities solved')}: <b>{solved}</b></li>
          <li>{x('অনুশীলনের সময় (মোট)', 'Practice time (total)')}: <b>{fmtMinutes(p.practiceMs)}</b> {x('মিনিট', 'min')}</li>
          <li>{x('টানা দিন', 'Current streak')}: <b>{p.streak.count}</b> ({x('সেরা', 'best')} {p.streak.best})</li>
          <li>{x('চলমান পথ', 'Active paths')}: {active.length ? active.map((tr) => `${tr.emoji} ${t(tr.name)}`).join(', ') : '—'}</li>
          {last && <li>{x('সবশেষ পাঠ', 'Last lesson')}: <Link className="font-bold text-indigo-700 underline" to={`/lesson/${last.id}`}>{t(last.title)}</Link></li>}
        </ul>
        <LinkButton to="/report" tone="ghost" className="mt-3">{x('পূর্ণ রিপোর্ট দেখুন / প্রিন্ট করুন', 'See the full report / print')}</LinkButton>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-1 font-extrabold">💪 {x('যা ভালো করছে', 'Going well')}</h2>
          {mastered.length ? <ul className="list-inside list-disc">{mastered.slice(0, 6).map((m) => <li key={m.skill.id}>{m.skill.label[lang]}</li>)}</ul> : <p className="text-sm">{x('এখনো কোনো দক্ষতায় চারটি প্রমাণ পূর্ণ হয়নি — এটা স্বাভাবিক, ধৈর্য ধরুন।', 'No skill has all four kinds of evidence yet — that is normal; be patient.')}</p>}
        </Card>
        <Card>
          <h2 className="mb-1 font-extrabold">🎯 {x('যেখানে সাহায্য লাগতে পারে', 'Could use some help')}</h2>
          {weak.length ? <ul className="list-inside list-disc">{weak.map((w) => <li key={w.skill}>{skillById(w.skill)?.label[lang] ?? w.skill}</li>)}</ul> : <p className="text-sm">{x('এখনো যথেষ্ট assessment তথ্য নেই।', 'Not enough assessment data yet.')}</p>}
        </Card>
      </div>

      <Card>
        <h2 className="mb-2 flex items-center gap-2 font-extrabold"><MessageCircle aria-hidden /> {x('কীভাবে সাহায্য করবেন', 'How you can help')}</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>{x('উত্তর বলে দেবেন না। জিজ্ঞেস করুন: “তুমি কী চেষ্টা করেছ? এরপর কী হতে পারে?”', 'Do not give the answer. Ask: “What have you tried? What do you think happens next?”')}</li>
          <li>{x('ভুল হলে প্রশংসা করুন — bug খুঁজে পাওয়াই প্রোগ্রামারের আসল কাজ।', 'Celebrate mistakes — finding bugs is the real work of programmers.')}</li>
          <li>{x('দিনে ১৫–২০ মিনিটই যথেষ্ট, বিশেষ করে ছোটদের জন্য। নিয়মিততা গতির চেয়ে বেশি জরুরি।', '15–20 minutes a day is plenty, especially for younger children. Regularity matters more than speed.')}</li>
          <li>{x('শেষে সন্তানকে বলতে বলুন আজ কী বানিয়েছে। ব্যাখ্যা করতে পারলেই সে শিখেছে।', 'Ask your child to show what they built. If they can explain it, they have learned it.')}</li>
          <li>{x('ছোটরা (৫–৭) পাশে বসে করলে সবচেয়ে ভালো।', 'Younger children (5–7) learn best with a grown-up sitting beside them.')}</li>
        </ul>
      </Card>

      <Card>
        <h2 className="mb-2 flex items-center gap-2 font-extrabold"><ShieldCheck aria-hidden className="text-green-700" /> {x('গোপনীয়তা ও নিরাপত্তা', 'Privacy and safety')}</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>{x('কোনো অ্যাকাউন্ট, ইমেইল, বিজ্ঞাপন বা tracker নেই।', 'No accounts, emails, ads or trackers.')}</li>
          <li>{x('অগ্রগতি শুধু এই ডিভাইসের browser-এ জমা থাকে। আমরা কোনো তথ্য সংগ্রহ করি না।', 'Progress is stored only in this device’s browser. We collect nothing.')}</li>
          <li>{x('প্রোফাইল-ধরনের project-এ মনে করিয়ে দেওয়া হয়েছে ব্যক্তিগত তথ্য (ঠিকানা, ফোন, স্কুল) না লিখতে। অনলাইন নিরাপত্তার পাঠও আছে।', 'Profile-style projects remind children not to include personal details (address, phone, school), and there is an online-safety lesson.')}</li>
          <li>{x('Web preview একটি বন্ধ sandbox-এ চলে — বাইরের সাইটে যেতে পারে না।', 'The web preview runs in a locked sandbox and cannot contact outside sites.')}</li>
          <li><Lock size={14} className="mr-1 inline" aria-hidden />{x('অন্য ডিভাইসে নিতে চাইলে Settings থেকে progress export/import করুন।', 'To move to another device, export/import progress from Settings.')}</li>
        </ul>
        <LinkButton to="/settings" tone="ghost" className="mt-3">{x('Settings', 'Settings')}</LinkButton>
      </Card>
    </div>
  );
}
