import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { BarChart3, BookOpen, Gamepad2, GraduationCap, Home, Menu, Rocket, Settings, Shield, X, FlaskConical, FolderKanban, Users, HelpCircle, Map as MapIcon, Info } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';
import { actions, isStorageOk, useAll } from '@/store/progress';
import { Toasts } from './Toasts';
import { levelFromXp } from '@/engines/progress/state';

function useBodyPrefs() {
  const { lang } = useI18n();
  const prefs = useAll().prefs;
  useEffect(() => {
    const h = document.documentElement;
    h.lang = lang;
    h.dataset.bigtext = prefs.bigText ? '1' : '0';
    h.dataset.motion = prefs.motion === 'system' ? '' : prefs.motion;
    document.title = lang === 'bn' ? 'SkillDev Academy — শিশুদের কোডিং ও AI শেখা' : 'SkillDev Academy — coding & AI for kids';
  }, [lang, prefs.bigText, prefs.motion]);
}

export function LangSwitch() {
  const { lang } = useI18n();
  return (
    <div role="group" aria-label="Language / ভাষা" className="inline-flex rounded-xl bg-indigo-100 p-1 text-sm font-bold">
      {(['bn', 'en'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => actions.setLang(l)} className={`rounded-lg px-3 py-1.5 min-h-9 ${lang === l ? 'bg-indigo-700 text-white' : 'text-indigo-900 hover:bg-indigo-200'}`}>
          {l === 'bn' ? 'বাংলা' : 'English'}
        </button>
      ))}
    </div>
  );
}

export function Layout() {
  const { x } = useI18n();
  const all = useAll();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useBodyPrefs();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [loc.pathname]);

  type NavItem = { to: string; icon: typeof Home; label: string; end?: boolean };
  const primary: NavItem[] = [
    { to: '/', icon: Home, label: x('হোম', 'Home'), end: true },
    { to: '/paths', icon: GraduationCap, label: x('শেখার পথ', 'Learn') },
    { to: '/dashboard', icon: BookOpen, label: x('ড্যাশবোর্ড', 'Dashboard') },
    { to: '/playground', icon: FlaskConical, label: x('Playground', 'Playground') },
    { to: '/games', icon: Gamepad2, label: x('Games', 'Games') },
    { to: '/projects', icon: FolderKanban, label: x('Projects', 'Projects') },
  ];
  const more: NavItem[] = [
    { to: '/roadmap', icon: MapIcon, label: x('Roadmap', 'Roadmap') },
    { to: '/assessments', icon: Rocket, label: x('Assessment', 'Assessments') },
    { to: '/report', icon: BarChart3, label: x('Progress Report', 'Progress report') },
    { to: '/parent', icon: Users, label: x('অভিভাবকের জন্য', 'Parent view') },
    { to: '/settings', icon: Settings, label: x('Settings', 'Settings') },
    { to: '/help', icon: HelpCircle, label: x('সাহায্য', 'Help') },
    { to: '/about', icon: Info, label: x('আমাদের সম্পর্কে', 'About') },
  ];
  const lvl = levelFromXp(all.xp);
  const link = ({ isActive }: { isActive: boolean }) => `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold min-h-10 ${isActive ? 'bg-indigo-700 text-white' : 'text-indigo-900 hover:bg-indigo-100'}`;

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-white focus:p-3">{x('মূল অংশে যাও', 'Skip to content')}</a>
      <header className="sticky top-0 z-40 border-b border-indigo-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-indigo-900">
            <img src={`${import.meta.env.BASE_URL}skilldev-logo-horizontal.png`} alt="SkillDev Academy" width={130} height={36} className="h-9 w-auto" decoding="async" />
          </Link>
          <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
            {primary.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={link}><n.icon size={16} aria-hidden />{n.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span title={x('তোমার Level ও XP', 'Your level and XP')} className="hidden items-center gap-1 rounded-xl bg-amber-100 px-2.5 py-1.5 text-sm font-bold text-amber-900 sm:inline-flex">⭐ Lv {lvl.level} · {all.xp} XP</span>
            <LangSwitch />
            <button type="button" aria-label={x('মেনু', 'Menu')} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-100 text-indigo-900">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-indigo-100 bg-white">
            <nav aria-label="Menu" className="mx-auto grid max-w-6xl grid-cols-2 gap-1 p-3 sm:grid-cols-3 md:grid-cols-4">
              {[...primary, ...more].map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={link}><n.icon size={16} aria-hidden />{n.label}</NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      {!isStorageOk() && (
        <div role="alert" className="bg-amber-100 px-3 py-2 text-center text-sm font-semibold text-amber-900">
          {x('এই ব্রাউজারে অগ্রগতি সংরক্ষণ করা যাচ্ছে না (private mode?)। Settings থেকে progress export করে রাখো।', 'This browser cannot save progress (private mode?). Export your progress from Settings to keep it.')}
        </div>
      )}

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-3 pb-24 pt-5 sm:pb-10">
        <Outlet />
      </main>

      <footer className="border-t border-indigo-100 bg-white">
        <div className="mx-auto grid max-w-6xl gap-3 px-3 py-6 text-sm text-indigo-900/80 sm:grid-cols-3">
          <div>
            <p className="font-bold text-indigo-900">SkillDev Academy</p>
            <p>{x('বাংলাদেশের শিশুদের জন্য বিনামূল্যের শেখার প্ল্যাটফর্ম (৫–১৬ বছর)।', 'A free learning platform for children in Bangladesh (ages 5–16).')}</p>
          </div>
          <div className="flex items-start gap-2">
            <Shield size={18} className="mt-0.5 shrink-0 text-green-700" aria-hidden />
            <p>{x('অ্যাকাউন্ট নেই, tracker নেই, বিজ্ঞাপন নেই। তোমার অগ্রগতি শুধু এই ডিভাইসের browser-এ থাকে।', 'No accounts, no trackers, no ads. Your progress stays only in this device’s browser.')}</p>
          </div>
          <p>{x('বাড়ির বড়দের জন্য: Parent View দেখো। ব্যাখ্যা: band/সঠিকতা সংখ্যা শুধু অনুশীলনের অনুমান।', 'For grown-ups: see Parent View. Scores are practice feedback, not official grades.')}</p>
        </div>
        <p className="border-t border-indigo-100 py-3 text-center text-xs text-indigo-900/70">&copy; {new Date().getFullYear()} SkillDev Academy. {x('সর্বস্বত্ব সংরক্ষিত।', 'All rights reserved.')}</p>
      </footer>
      <Toasts />
    </div>
  );
}
