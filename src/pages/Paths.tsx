import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { TRACKS, lessonsOfTrack } from '@/curriculum';
import { Card, LinkButton, PageTitle, ProgressBar, TRACK_COLORS } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';
import { useAll } from '@/store/progress';
import { nextLesson, trackStats } from '@/utils/info';

export default function PathsPage() {
  const { x, t } = useI18n();
  const p = useAll();
  return (
    <div>
      <PageTitle emoji="🧭" title={x('শেখার পথ', 'Learning paths')} subtitle={x('চারটি পথ — বয়স অনুযায়ী সাজানো। বয়স শুধু পরামর্শ; আগ্রহ ও অভিজ্ঞতা অনুযায়ী যেকোনো পথে যাও।', 'Four paths arranged by age. Age is only a suggestion — pick the path that fits your interest and experience.')} />
      <div className="grid gap-4 md:grid-cols-2">
        {TRACKS.map((tr) => {
          const c = TRACK_COLORS[tr.color];
          const s = trackStats(p, tr.id);
          const nx = nextLesson(p, tr.id);
          return (
            <article key={tr.id} className={`rounded-2xl p-5 ring-2 ${c.bg} ${c.ring}`}>
              <div className="flex items-start gap-3">
                <span className="text-5xl" aria-hidden>{tr.emoji}</span>
                <div>
                  <h2 className={`text-xl font-extrabold ${c.text}`}>{t(tr.name)}</h2>
                  <p className="text-sm font-semibold">{x('বয়স', 'Ages')} {tr.ageRange} · {t(tr.grades)}</p>
                </div>
              </div>
              <p className="mt-2">{t(tr.summary)}</p>
              <p className="mt-2 text-sm"><b>{x('শেখার ধরন', 'Style')}:</b> {t(tr.style)}</p>
              <div className="mt-3"><ProgressBar value={s.ratio} tone="green" label={t(tr.name)} /><p className="mt-1 text-xs font-semibold">{s.done}/{s.total} {x('পাঠ সম্পন্ন', 'lessons done')} · ⭐ {s.stars}/{s.maxStars}</p></div>
              <div className="mt-3 flex flex-wrap gap-2">
                <LinkButton to={`/track/${tr.id}`}>{x('পথটি দেখো', 'Open path')} <ArrowRight size={16} /></LinkButton>
                {nx && <LinkButton to={`/lesson/${nx.id}`} tone="ghost">{s.done ? x('এরপর', 'Next') : x('শুরু করো', 'Start')}: {t(nx.title)}</LinkButton>}
              </div>
              <p className="mt-2 text-xs text-indigo-900/70">{lessonsOfTrack(tr.id).length} {x('টি পূর্ণ পাঠ', 'complete lessons')}</p>
            </article>
          );
        })}
      </div>
      <Card className="mt-6">
        <h2 className="font-extrabold">{x('কোথা থেকে শুরু করব ঠিক করতে পারছ না?', 'Not sure where to start?')}</h2>
        <p className="text-sm">{x('Placement quiz করো — কয়েকটি প্রশ্নে একটি পরামর্শ পাবে। (এটি কোনো পরীক্ষা নয়।)', 'Take the placement quiz — a few questions lead to a suggestion. (It is not an exam.)')}</p>
        <Link to="/assessment/placement" className="mt-2 inline-block font-bold text-indigo-700 underline">{x('Placement quiz শুরু করো', 'Start the placement quiz')}</Link>
      </Card>
    </div>
  );
}
