import { useRef, useState } from 'react';
import { Download, Trash2, Upload, Volume2 } from 'lucide-react';
import { Button, Card, Note, PageTitle } from '@/components/common/ui';
import { LangSwitch } from '@/components/common/Layout';
import { useI18n } from '@/hooks/useI18n';
import { actions, isStorageOk, useAll } from '@/store/progress';

const speechAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-indigo-50 min-h-12">
      <input type="checkbox" className="mt-1 h-6 w-6" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span><b className="block">{label}</b>{hint && <span className="text-sm text-indigo-900/80">{hint}</span>}</span>
    </label>
  );
}

export default function SettingsPage() {
  const { x } = useI18n();
  const p = useAll();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState<'reset' | 'projects' | null>(null);
  const json = actions.exportJson();

  function exportFile() {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `skilldev-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg({ ok: true, text: x('Progress file ডাউনলোড হয়েছে।', 'Progress file downloaded.') });
  }
  async function importFile(f: File | undefined) {
    if (!f) return;
    if (f.size > 5_000_000) { setMsg({ ok: false, text: x('File অনেক বড় (৫ MB-এর বেশি)।', 'File is too large (over 5 MB).') }); return; }
    const r = actions.importJson(await f.text());
    setMsg(r.ok ? { ok: true, text: x('Progress ফিরিয়ে আনা হয়েছে ✅', 'Progress restored ✅') } : { ok: false, text: x('এই file পড়া যায়নি: ', 'Could not read this file: ') + (r.error ?? '') });
    if (file.current) file.current.value = '';
  }
  function testVoice() {
    if (!speechAvailable()) { setMsg({ ok: false, text: x('এই ডিভাইসে speech পাওয়া যাচ্ছে না।', 'Speech is not available on this device.') }); return; }
    const u = new SpeechSynthesisUtterance(p.prefs.lang === 'bn' ? 'হ্যালো! আমি তোমার শেখার সঙ্গী।' : 'Hello! I am your learning buddy.');
    u.lang = p.prefs.lang === 'bn' ? 'bn-BD' : 'en-US';
    u.rate = p.prefs.speechRate;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  return (
    <div className="space-y-5">
      <PageTitle emoji="⚙️" title={x('Settings', 'Settings')} />
      <Card>
        <h2 className="mb-2 font-extrabold">{x('ভাষা', 'Language')}</h2>
        <LangSwitch />
        <p className="mt-1 text-sm text-indigo-900/80">{x('Technical শব্দ (যেমন loop, variable) English-ই থাকে।', 'Technical words such as loop and variable stay in English.')}</p>
      </Card>

      <Card>
        <h2 className="mb-1 font-extrabold">{x('সহজে ব্যবহার', 'Accessibility and comfort')}</h2>
        <Toggle label={x('বড় লেখা', 'Larger text')} checked={p.prefs.bigText} onChange={(v) => actions.setPrefs({ bigText: v })} />
        <div className="rounded-xl p-2">
          <label className="block font-bold" htmlFor="motion">{x('অ্যানিমেশন', 'Animations')}</label>
          <select id="motion" value={p.prefs.motion} onChange={(e) => actions.setPrefs({ motion: e.target.value as 'system' | 'reduce' | 'full' })} className="mt-1 rounded-lg border-2 border-indigo-200 px-3 py-2 min-h-11">
            <option value="system">{x('ডিভাইসের সেটিং অনুযায়ী', 'Follow my device')}</option>
            <option value="reduce">{x('কম', 'Reduced')}</option>
            <option value="full">{x('পূর্ণ', 'Full')}</option>
          </select>
        </div>
        <Toggle label={x('সব module খোলা দেখাও', 'Show all modules as open')} hint={x('Roadmap-এ 🔒 লুকায়।', 'Hides the 🔒 hints on the roadmap.')} checked={p.prefs.openAll} onChange={(v) => actions.setPrefs({ openAll: v })} />
      </Card>

      <Card>
        <h2 className="mb-1 flex items-center gap-2 font-extrabold"><Volume2 aria-hidden /> {x('কণ্ঠস্বর (পড়ে শোনানো)', 'Voice (read aloud)')}</h2>
        <Toggle label={x('Speak বোতাম দেখাও', 'Show Speak buttons')} hint={x('এটি ডিভাইসের নিজস্ব কণ্ঠস্বর ব্যবহার করে। এখনো কোনো রেকর্ড করা বাংলা কণ্ঠস্বর যোগ করা হয়নি; বাংলা কণ্ঠস্বর ডিভাইসে না থাকলে কিছুই শোনা যাবে না।', 'This uses your device’s own voice. No recorded voice-overs have been added yet; if your device has no Bangla voice you may hear nothing in Bangla.')} checked={p.prefs.speech} onChange={(v) => actions.setPrefs({ speech: v })} />
        <div className="flex flex-wrap items-center gap-3 p-2">
          <label className="text-sm font-semibold">{x('গতি', 'Speed')} {p.prefs.speechRate.toFixed(1)}<input type="range" min={0.6} max={1.2} step={0.1} value={p.prefs.speechRate} onChange={(e) => actions.setPrefs({ speechRate: +e.target.value })} className="ml-2 align-middle" /></label>
          <Button tone="ghost" onClick={testVoice}>{x('পরীক্ষা করো', 'Test voice')}</Button>
        </div>
        {!speechAvailable() && <Note tone="amber">{x('এই browser-এ speech পাওয়া যাচ্ছে না।', 'This browser does not support speech.')}</Note>}
      </Card>

      <Card>
        <h2 className="mb-1 font-extrabold">{x('আমার তথ্য', 'My data')}</h2>
        <p className="mb-3 text-sm text-indigo-900/80">{x('সব তথ্য শুধু এই browser-এ আছে (' + (json.length / 1024).toFixed(1) + ' KB)। ব্রাউজারের data মুছলে বা অন্য ডিভাইসে গেলে এটি হারাবে — তাই মাঝে মাঝে export করে রাখো।', 'All data lives only in this browser (' + (json.length / 1024).toFixed(1) + ' KB). Clearing browser data or switching device loses it — so export a backup now and then.')}</p>
        {!isStorageOk() && <Note tone="red">{x('এই browser সংরক্ষণ করতে দিচ্ছে না — export-ই একমাত্র উপায়।', 'This browser is not letting us save — exporting is your only backup.')}</Note>}
        <div className="mt-2 flex flex-wrap gap-2">
          <Button onClick={exportFile}><Download size={16} /> {x('Export (backup)', 'Export (backup)')}</Button>
          <Button tone="ghost" onClick={() => file.current?.click()}><Upload size={16} /> {x('Import (ফেরত আনো)', 'Import (restore)')}</Button>
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="import file" onChange={(e) => importFile(e.target.files?.[0])} />
        </div>
        {msg && <div className="mt-3"><Note tone={msg.ok ? 'green' : 'red'}>{msg.text}</Note></div>}
      </Card>

      <Card>
        <h2 className="mb-1 font-extrabold text-red-800">{x('মুছে ফেলা', 'Danger zone')}</h2>
        <div className="flex flex-wrap gap-2">
          <Button tone="danger" onClick={() => setConfirm('projects')}><Trash2 size={16} /> {x('সংরক্ষিত project মুছো', 'Delete saved projects')}</Button>
          <Button tone="danger" onClick={() => setConfirm('reset')}><Trash2 size={16} /> {x('সব progress মুছো', 'Reset all progress')}</Button>
        </div>
        {confirm && (
          <div role="alertdialog" aria-label="confirm" className="mt-3 rounded-xl bg-red-50 p-3 ring-1 ring-red-200">
            <p className="font-bold">{confirm === 'reset' ? x('সব XP, badge, project ও progress মুছে যাবে। আগে export করেছ? নিশ্চিত?', 'All XP, badges, projects and progress will be erased. Did you export first? Sure?') : x('সংরক্ষিত সব project মুছে যাবে। নিশ্চিত?', 'All saved projects will be deleted. Sure?')}</p>
            <div className="mt-2 flex gap-2">
              <Button tone="danger" onClick={() => { confirm === 'reset' ? actions.resetAll() : actions.clearProjects(); setConfirm(null); setMsg({ ok: true, text: x('মুছে ফেলা হয়েছে।', 'Done.') }); }}>{x('হ্যাঁ, মুছো', 'Yes, erase')}</Button>
              <Button tone="ghost" onClick={() => setConfirm(null)}>{x('না', 'Cancel')}</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
