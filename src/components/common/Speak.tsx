import { useEffect, useRef, useState } from 'react';
import { Pause, RotateCcw, Volume2 } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';
import { audioFor } from '@/curriculum/audio-manifest';
import { useProgress } from '@/store/progress';

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

function pickVoice(lang: 'bn' | 'en'): SpeechSynthesisVoice | undefined {
  if (!supported()) return undefined;
  const vs = window.speechSynthesis.getVoices();
  return vs.find((v) => v.lang.toLowerCase().startsWith(lang));
}

/**
 * Listen button. Uses a real recording when the audio manifest has one for this key; otherwise it falls back to the
 * device's built-in text-to-speech voice (if the device has one for the language) and says so honestly.
 */
export function Speak({ text, audioKey, label, always = false }: { text: string; audioKey?: string; label?: string; always?: boolean }) {
  const { lang, x } = useI18n();
  const enabled = useProgress((p) => p.prefs.speech);
  const rate = useProgress((p) => p.prefs.speechRate);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [voiceOk, setVoiceOk] = useState(() => !!pickVoice(lang));
  const file = audioKey ? audioFor(audioKey, lang) : undefined;

  useEffect(() => {
    if (!supported()) return;
    const upd = () => setVoiceOk(!!pickVoice(lang));
    upd();
    window.speechSynthesis.addEventListener?.('voiceschanged', upd);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', upd);
  }, [lang]);

  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => stop(), [text, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  function stop() {
    audio.current?.pause();
    if (supported()) window.speechSynthesis.cancel();
    setPlaying(false);
  }
  function play() {
    stop();
    if (file) {
      const a = new Audio(new URL(file, document.baseURI).href);
      a.playbackRate = rate;
      a.onended = () => setPlaying(false);
      audio.current = a;
      void a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      return;
    }
    if (!supported()) return;
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.lang = v?.lang ?? (lang === 'bn' ? 'bn-BD' : 'en-US');
    u.rate = rate;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    window.speechSynthesis.speak(u);
    setPlaying(true);
  }

  if (!enabled && !always) return null;
  const canSpeak = !!file || (supported() && voiceOk);
  const title = canSpeak
    ? file ? x('রেকর্ড করা অডিও', 'Recorded audio') : x('ডিভাইসের নিজস্ব কণ্ঠ (পেশাদার narration নয়)', 'Your device’s own voice (not professional narration)')
    : x('এই ডিভাইসে এই ভাষার কণ্ঠ পাওয়া যায়নি', 'No voice for this language was found on this device');
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" onClick={playing ? stop : play} disabled={!canSpeak} title={title} aria-label={`${playing ? x('থামাও', 'Pause') : x('শোনো', 'Listen')}${label ? ': ' + label : ''}`}
        className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1.5 text-sm font-semibold text-sky-900 hover:bg-sky-200 disabled:opacity-50 min-h-9">
        {playing ? <Pause size={16} /> : <Volume2 size={16} />}
        <span>{playing ? x('থামাও', 'Pause') : x('শোনো', 'Listen')}</span>
        {!file && canSpeak && <span className="text-[10px] font-normal opacity-70">({x('ডিভাইস কণ্ঠ', 'device voice')})</span>}
      </button>
      {playing && (
        <button type="button" onClick={play} aria-label={x('আবার শোনো', 'Replay')} className="rounded-full bg-sky-100 p-2 text-sky-900 hover:bg-sky-200">
          <RotateCcw size={14} />
        </button>
      )}
    </span>
  );
}
