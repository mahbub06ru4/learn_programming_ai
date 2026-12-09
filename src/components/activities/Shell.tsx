import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Lightbulb, RotateCcw, Eye } from 'lucide-react';
import type { Activity, L } from '@/types';
import { useI18n } from '@/hooks/useI18n';
import { actions, useProgress } from '@/store/progress';
import { Button, Note, Pill } from '@/components/common/ui';
import { Speak } from '@/components/common/Speak';

export interface Ctl {
  solved: boolean;
  revealed: boolean;
  attempts: number;
  /** random seed for this run (used to shuffle options) */
  seed: number;
  /** Register an attempt. Returns ok so callers can chain. */
  check: (ok: boolean, msg?: L) => boolean;
  /** Show a message without counting an attempt */
  say: (msg: L | null, ok?: boolean) => void;
  /** Lock inputs after the solution was shown or solved */
  locked: boolean;
}

const ROLE: Record<Activity['role'], { bn: string; en: string; emoji: string; tone: 'blue' | 'orange' | 'purple' }> = {
  explore: { bn: 'পরীক্ষা করো', en: 'Experiment', emoji: '🔍', tone: 'blue' },
  guided: { bn: 'সাথে সাথে অনুশীলন', en: 'Guided practice', emoji: '🤝', tone: 'orange' },
  independent: { bn: 'নিজে করো', en: 'Independent challenge', emoji: '🏆', tone: 'purple' },
};

/**
 * Shared frame for every activity: prompt, progressive hints, attempt counting, "show solution", feedback and progress
 * recording. Solving it yourself (no solution reveal) is what counts as mastery evidence.
 */
export function ActivityShell({ a, practice, onSolved, children, speak }: { a: Activity; practice?: boolean; onSolved?: () => void; speak?: boolean; children: (c: Ctl) => ReactNode }) {
  const { x, t } = useI18n();
  const before = useProgress((p) => p.activities[a.id]);
  const [run, setRun] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hints, setHints] = useState(0);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const seed = useRef(Math.floor(Math.random() * 1e9));
  const live = useRef({ attempts: 0, hints: 0 });
  live.current = { attempts, hints };

  const check = useCallback((ok: boolean, m?: L) => {
    const n = live.current.attempts + 1;
    setAttempts(n);
    if (ok) {
      setSolved(true);
      setMsg({ ok: true, text: m ? t(m) : x('দারুণ! ঠিক হয়েছে। 🎉', 'Great! That is correct. 🎉') });
      actions.recordActivity(a.id, { solved: true, reviewed: false, attempts: n, hints: live.current.hints }, { practice });
      onSolved?.();
    } else {
      setMsg({ ok: false, text: m ? t(m) : x('এখনো হয়নি — আবার চেষ্টা করো। ভুল করা শেখারই অংশ! 💪', 'Not yet — try again. Mistakes are part of learning! 💪') });
      // gentle automatic nudge: every 2nd wrong attempt opens the next hint
      if (n % 2 === 0) setHints((h) => Math.min(a.hints.length, Math.max(h, Math.floor(n / 2))));
    }
    return ok;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.id, practice, onSolved, t, x]);

  const say = useCallback((m: L | null, ok = false) => setMsg(m ? { ok, text: t(m) } : null), [t]);

  const ctl: Ctl = useMemo(() => ({ solved, revealed, attempts, seed: seed.current + run, check, say, locked: solved || revealed }), [solved, revealed, attempts, run, check, say]);
  const role = ROLE[a.role];

  function reveal() {
    setRevealed(true);
    setConfirmReveal(false);
    actions.recordActivity(a.id, { solved: false, reviewed: true, attempts: live.current.attempts, hints: live.current.hints }, { practice });
  }
  function again() {
    setRun((r) => r + 1);
    setAttempts(0);
    setHints(0);
    setSolved(false);
    setRevealed(false);
    setMsg(null);
  }

  const promptText = t(a.prompt);
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-indigo-100 sm:p-5" aria-label={t(a.title)}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Pill tone={role.tone}>{role.emoji} {x(role.bn, role.en)}</Pill>
        <h3 className="text-lg font-extrabold text-indigo-950">{t(a.title)}</h3>
        {before?.solved && <Pill tone="green"><CheckCircle2 size={12} /> {x('আগে সমাধান করেছ', 'Solved before')}</Pill>}
      </div>
      <div className="mb-3 flex flex-wrap items-start gap-2">
        <p className="flex-1 min-w-48 text-indigo-950">{promptText}</p>
        {speak && <Speak text={promptText} label={t(a.title)} always />}
      </div>

      <div key={run}>{children(ctl)}</div>

      {msg && (
        <div role="status" aria-live="polite" className={`mt-3 rounded-xl p-3 text-sm font-semibold ring-1 ${msg.ok ? 'bg-green-50 text-green-900 ring-green-200 pop' : 'bg-orange-50 text-orange-900 ring-orange-200 shake'}`}>
          {msg.text}
        </div>
      )}
      {solved && a.explain && <div className="mt-2"><Note tone="green">💡 {t(a.explain)}</Note></div>}

      {hints > 0 && (
        <ol className="mt-3 space-y-2" aria-label={x('ইঙ্গিত', 'Hints')}>
          {a.hints.slice(0, hints).map((h, i) => (
            <li key={i} className="rounded-xl bg-amber-50 p-2.5 text-sm text-amber-950 ring-1 ring-amber-200"><Lightbulb size={14} className="mr-1 inline" aria-hidden />{x('ইঙ্গিত', 'Hint')} {i + 1}: {t(h)}</li>
          ))}
        </ol>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!solved && !revealed && a.hints.length > 0 && (
          <Button tone="ghost" disabled={hints >= a.hints.length} onClick={() => setHints((h) => Math.min(a.hints.length, h + 1))}>
            <Lightbulb size={16} /> {hints >= a.hints.length ? x('আর ইঙ্গিত নেই', 'No more hints') : x('ইঙ্গিত দাও', 'Give me a hint')}
          </Button>
        )}
        {!solved && !revealed && (attempts >= 2 || confirmReveal) && !confirmReveal && (
          <Button tone="ghost" onClick={() => setConfirmReveal(true)}><Eye size={16} /> {x('সমাধান দেখাও', 'Show the solution')}</Button>
        )}
        {!solved && !revealed && attempts < 2 && !confirmReveal && (
          <button type="button" onClick={() => setConfirmReveal(true)} className="text-sm font-semibold text-indigo-700 underline underline-offset-2 min-h-11 px-1">{x('আমি আটকে গেছি', 'I am stuck')}</button>
        )}
        {(solved || revealed) && <Button tone="ghost" onClick={again}><RotateCcw size={16} /> {x('আবার করি', 'Try again')}</Button>}
      </div>
      {confirmReveal && !revealed && (
        <div className="mt-3 rounded-xl bg-indigo-50 p-3 text-sm ring-1 ring-indigo-200">
          <p className="mb-2">{x('সমাধান দেখলে এটি “নিজে সমাধান” হিসেবে গণ্য হবে না, তবে শেখার জন্য ঠিক আছে। দেখবে?', 'If you look at the solution it will not count as “solved by yourself”, but that is fine for learning. Show it?')}</p>
          <div className="flex gap-2">
            <Button tone="sun" onClick={reveal}>{x('হ্যাঁ, দেখাও', 'Yes, show it')}</Button>
            <Button tone="ghost" onClick={() => setConfirmReveal(false)}>{x('না, আরেকবার চেষ্টা করি', 'No, I will try again')}</Button>
          </div>
        </div>
      )}
    </section>
  );
}
