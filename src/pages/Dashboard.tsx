import { Link } from 'react-router-dom';
import { Flame, Gamepad2, Star, Trophy } from 'lucide-react';
import { BADGES } from '@/engines/progress/mastery';
import { LESSONS, dailyChallenge, skillById, trackById } from '@/curriculum';
import { Card, LinkButton, PageTitle, Pill, ProgressBar, Stars, TRACK_COLORS } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';
import { actions, useAll } from '@/store/progress';
import { dayKey, levelFromXp } from '@/engines/progress/state';
import { skillSummary } from '@/engines/assessment/engine';
import { lastLesson, nextLesson, trackStats } from '@/utils/info';
import { TRACKS } from '@/curriculum';
import type { TrackId } from '@/types';

export default function DashboardPage() {
  const { x, t, lang } = useI18n();
  const p = useAll();
  const lvl = levelFromXp(p.xp);
  const tid: TrackId = p.trackId ?? 'little-thinkers';
  const track = trackById(tid);
  const cont = lastLesson(p);
  const nx = nextLesson(p, tid);
  const daily = dailyChallenge(dayKey(), p.trackId ?? undefined);
  const dailyDone = !!p.daily[dayKey()];
  const done = LESSONS.filter((l) => p.lessons[l.id]?.completed);
  const weak = skillSummary(p.assessments).filter((s) => s.total >= 2 && s.pct < 0.6).slice(0, 3);
  const earned = BADGES.filter((b) => p.badges[b.id]);
  const recent = [...done].sort((a, b) => (p.lessons[b.id]?.completedAt ?? 0) - (p.lessons[a.id]?.completedAt ?? 0)).slice(0, 3);
  return (
    <div className="space-y-5">
      <PageTitle emoji="🏠" title={x('আমার ড্যাশবোর্ড', 'My dashboard')} subtitle={x('আজ কী শিখবে?', 'What will you learn today?')} />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <p className="text-sm font-semibold text-indigo-900/70">{x('আমার track', 'My track')}</p>
          <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label="track">
            {TRACKS.map((tr) => <button key={tr.id} type="button" aria-pressed={tid === tr.id} onClick={() => actions.setTrack(tr.id)} className={`rounded-xl px-3 py-2 text-sm font-bold ring-2 min-h-11 ${tid === tr.id ? `${TRACK_COLORS[tr.color].solid} text-white ring-transparent` : 'bg-white ring-indigo-100 hover:bg-indigo-50'}`}>{tr.emoji} {t(tr.name)}</button>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {cont && <LinkButton to={`/lesson/${cont.id}`} tone="sun">{x('চালিয়ে যাও', 'Continue')}: {t(cont.title)}</LinkButton>}
            {nx && nx.id !== cont?.id && <LinkButton to={`/lesson/${nx.id}`} tone="brand">{x('এরপর', 'Next')}: {t(nx.title)}</LinkButton>}
            {!nx && <p className="font-bold text-green-700">🎉 {x('এই পথের সব পাঠ শেষ!', 'You finished every lesson in this path!')}</p>}
          </div>
          <div className="mt-4"><ProgressBar value={trackStats(p, tid).ratio} tone="green" label={t(track.name)} /><p className="mt-1 text-xs font-semibold">{trackStats(p, tid).done}/{trackStats(p, tid).total} {x('পাঠ সম্পন্ন', 'lessons done')}</p></div>
        </Card>
        <Card>
          <div className="flex items-center gap-2 text-lg font-extrabold"><Star className="text-amber-500" aria-hidden /> Level {lvl.level}</div>
          <ProgressBar value={lvl.into / lvl.need} tone="orange" label="xp" />
          <p className="mt-1 text-sm">{lvl.into}/{lvl.need} XP · {x('মোট', 'total')} {p.xp}</p>
          <p className="mt-3 flex items-center gap-2 font-bold"><Flame className="text-orange-500" aria-hidden /> {p.streak.count} {x('দিনের ধারা', 'day streak')} <span className="text-xs font-normal text-indigo-900/70">({x('সেরা', 'best')} {p.streak.best})</span></p>
          <p className="mt-1 text-xs text-indigo-900/70">{x('একদিন বাদ গেলে সমস্যা নেই — আবার শুরু করলেই হয়।', 'Missing a day is fine — just start again.')}</p>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2 font-extrabold"><Gamepad2 aria-hidden /> {x('আজকের challenge', 'Today’s challenge')}</h2>
          {daily ? (
            <>
              <p className="mt-1"><b>{t(daily.title)}</b> <Pill tone="gray">{daily.kind}</Pill></p>
              <p className="text-sm text-indigo-900/80">{dailyDone ? x('✅ আজকের challenge শেষ!', '✅ Done for today!') : x('একটি সমাধান করলেই বোনাস XP। সময়ের তাড়া নেই।', 'Solve one for bonus XP. No timer, no rush.')}</p>
              <LinkButton to="/games" tone="sun" className="mt-2">{dailyDone ? x('আরও খেলো', 'Play more') : x('শুরু করো', 'Start')}</LinkButton>
            </>
          ) : <p>{x('এখনো কোনো challenge নেই।', 'No challenge yet.')}</p>}
        </Card>
        <Card>
          <h2 className="flex items-center gap-2 font-extrabold"><Trophy aria-hidden /> {x('আমার badge', 'My badges')} ({earned.length}/{BADGES.length})</h2>
          {earned.length === 0 ? <p className="mt-1 text-sm">{x('প্রথম activity সমাধান করলেই প্রথম badge!', 'Solve your first activity to earn your first badge!')}</p> : (
            <ul className="mt-2 flex flex-wrap gap-2">{earned.map((b) => <li key={b.id} title={b.description[lang]} className="rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-bold ring-1 ring-amber-200"><span aria-hidden>{b.emoji}</span> {b.name[lang]}</li>)}</ul>
          )}
          <Link to="/report" className="mt-2 inline-block text-sm font-bold text-indigo-700 underline">{x('সব badge ও রিপোর্ট', 'All badges and the report')}</Link>
        </Card>
      </div>

      {recent.length > 0 && (
        <Card>
          <h2 className="mb-2 font-extrabold">{x('সম্প্রতি শেষ করেছ', 'Recently finished')}</h2>
          <ul className="grid gap-2 sm:grid-cols-3">{recent.map((l) => <li key={l.id}><Link to={`/lesson/${l.id}`} className="flex items-center justify-between gap-2 rounded-xl bg-green-50 p-3 ring-1 ring-green-200 min-h-12"><span className="font-semibold">{t(l.title)}</span><Stars n={p.lessons[l.id]?.stars ?? 0} size={14} /></Link></li>)}</ul>
        </Card>
      )}

      {weak.length > 0 && (
        <Card>
          <h2 className="mb-1 font-extrabold">🎯 {x('আরেকটু অনুশীলন দরকার', 'Worth practising more')}</h2>
          <ul className="list-inside list-disc">{weak.map((w) => <li key={w.skill}>{skillById(w.skill)?.label[lang] ?? w.skill} ({Math.round(w.pct * 100)}%)</li>)}</ul>
          <LinkButton to="/games" tone="ghost" className="mt-2">{x('অনুশীলন করি', 'Practice')}</LinkButton>
        </Card>
      )}
    </div>
  );
}
