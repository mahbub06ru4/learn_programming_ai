import { useEffect } from 'react';
import { dismissEvent, useEvents, type ToastEvent } from '@/store/progress';
import { useI18n } from '@/hooks/useI18n';
import { BADGES } from '@/engines/progress/mastery';

function Toast({ e }: { e: ToastEvent }) {
  const { t, lang } = useI18n();
  useEffect(() => {
    const id = setTimeout(() => dismissEvent(e.id), 3500);
    return () => clearTimeout(id);
  }, [e.id]);
  let text = t(e.text);
  if (e.kind === 'badge') {
    const id = e.text.en.replace('New badge: ', '');
    const b = BADGES.find((x) => x.id === id);
    if (b) text = `${lang === 'bn' ? 'নতুন badge: ' : 'New badge: '}${b.name[lang]}`;
  }
  return (
    <div role="status" className="pop flex items-center gap-2 rounded-2xl bg-indigo-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg">
      <span aria-hidden className="text-lg">{e.emoji ?? '✨'}</span>
      <span>{text}</span>
    </div>
  );
}

/** Gentle rewards: XP, badges, level-ups. Polite live region, never blocks the screen. */
export function Toasts() {
  const events = useEvents();
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-50 flex w-[min(92vw,26rem)] -translate-x-1/2 flex-col gap-2 sm:bottom-6">
      {events.map((e) => (
        <div key={e.id} className="pointer-events-auto"><Toast e={e} /></div>
      ))}
    </div>
  );
}
