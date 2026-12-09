import { useMemo } from 'react';
import type { L, Lang } from '@/types';
import { useProgress } from '@/store/progress';

export interface I18n {
  lang: Lang;
  /** pick a string for the current language: x('বাংলা', 'English') */
  x: (bn: string, en: string) => string;
  /** pick from a bilingual object */
  t: (l: L | undefined) => string;
}

/** Bangla is the default language; English is one tap away. Technical terms stay in English inside Bangla text. */
export function useI18n(): I18n {
  const lang = useProgress((p) => p.prefs.lang);
  return useMemo(() => ({ lang, x: (bn, en) => (lang === 'bn' ? bn : en), t: (l) => (l ? l[lang] : '') }), [lang]);
}
