import { useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { grade, type Graded, type PreparedQuestion } from '@/engines/assessment/engine';
import { useI18n } from '@/hooks/useI18n';
import { Button, ProgressBar } from './ui';

/** One question at a time. `feedback` = show the answer and explanation after each question (lessons); false = deferred (tests). */
export function QuizRunner({ prepared, feedback, onFinish }: { prepared: PreparedQuestion[]; feedback: boolean; onFinish: (g: Graded) => void }) {
  const { t, x } = useI18n();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const cur = prepared[i];
  if (!cur) return null;
  const correctDisplay = cur.order.indexOf(cur.q.answer);

  function next(choice: number) {
    const a = [...answers, choice];
    setAnswers(a);
    setChosen(null);
    if (i + 1 >= prepared.length) onFinish(grade(prepared, a));
    else setI(i + 1);
  }
  const pick = (d: number) => {
    if (chosen !== null) return;
    setChosen(d);
    if (!feedback) next(d);
  };
  return (
    <div>
      <div className="mb-2 flex items-center gap-3">
        <ProgressBar value={i / prepared.length} label="quiz" />
        <span className="shrink-0 text-sm font-bold">{i + 1}/{prepared.length}</span>
      </div>
      <h3 className="text-lg font-bold text-indigo-950">{t(cur.q.prompt)}</h3>
      {cur.q.code && <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-sm text-slate-100">{cur.q.code}</pre>}
      <div className="mt-3 grid gap-2" role="group" aria-label={x('উত্তর বাছো', 'Choose an answer')}>
        {cur.order.map((optIdx, d) => {
          const isChosen = chosen === d;
          const isRight = d === correctDisplay;
          const reveal = feedback && chosen !== null;
          return (
            <button key={d} type="button" disabled={chosen !== null} onClick={() => pick(d)}
              className={`flex items-center gap-2 rounded-xl p-3 text-left font-semibold ring-2 min-h-12 ${reveal && isRight ? 'bg-green-100 ring-green-400' : reveal && isChosen ? 'bg-red-50 ring-red-300' : 'bg-white ring-indigo-100 hover:bg-indigo-50'}`}>
              {reveal && isRight && <CheckCircle2 size={18} className="text-green-700" />}
              {reveal && isChosen && !isRight && <XCircle size={18} className="text-red-700" />}
              <span>{t(cur.q.options[optIdx])}</span>
            </button>
          );
        })}
      </div>
      {feedback && chosen !== null && (
        <div className="mt-3 pop">
          <div className={`rounded-xl p-3 text-sm font-semibold ring-1 ${chosen === correctDisplay ? 'bg-green-50 text-green-900 ring-green-200' : 'bg-orange-50 text-orange-900 ring-orange-200'}`}>
            {chosen === correctDisplay ? x('ঠিক! ', 'Correct! ') : x('ঠিক উত্তর সবুজ রঙে দেখানো হয়েছে। ', 'The right answer is shown in green. ')}💡 {t(cur.q.explain)}
          </div>
          <Button className="mt-2" onClick={() => next(chosen)}>{i + 1 >= prepared.length ? x('শেষ করো', 'Finish') : x('পরের প্রশ্ন', 'Next question')} <ArrowRight size={16} /></Button>
        </div>
      )}
    </div>
  );
}
