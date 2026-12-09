/**
 * AUDIO MANIFEST
 * ---------------------------------------------------------------------------------------------
 * Narration for the younger tracks can be real recorded audio. To add a recording:
 *   1. Put an .mp3 in  public/audio/<lang>/  (for example public/audio/bn/lt-01.explain.mp3)
 *   2. Add one line below:  'lt-01.explain': { bn: 'audio/bn/lt-01.explain.mp3' }
 * Keys follow  `${lessonId}.${part}`  where part is one of: title, explain, realLife, summary.
 *
 * HONEST STATUS: no recordings ship with this release, so the manifest is empty. Until a recording exists,
 * the app can optionally use the browser's built-in speech synthesis (if the device has a voice for the
 * language). That fallback is clearly labelled in the UI as "device voice" and is NOT professional narration.
 */
export type AudioEntry = Partial<Record<'bn' | 'en', string>>;
export const AUDIO_MANIFEST: Record<string, AudioEntry> = {};

export const audioKey = (lessonId: string, part: 'title' | 'explain' | 'realLife' | 'summary') => `${lessonId}.${part}`;
export const audioFor = (key: string, lang: 'bn' | 'en') => AUDIO_MANIFEST[key]?.[lang];
