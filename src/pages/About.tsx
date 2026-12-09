import { STATS } from '@/curriculum';
import { Card, LinkButton, PageTitle } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';

export default function AboutPage() {
  const { x } = useI18n();
  const s = STATS();
  const list = (items: [string, string][]) => <ul className="list-inside list-disc space-y-1">{items.map(([bn, en], i) => <li key={i}>{x(bn, en)}</li>)}</ul>;
  return (
    <div className="space-y-5">
      <PageTitle emoji="💡" title={x('SkillDev Academy সম্পর্কে', 'About SkillDev Academy')} subtitle={x('বাংলাদেশের ৫–১৬ বছর বয়সী শিশুদের জন্য বিনামূল্যের, অ্যাকাউন্টবিহীন coding ও AI শেখার প্ল্যাটফর্ম।', 'A free, account-free coding and AI learning platform for children aged 5–16 in Bangladesh.')} />
      <Card>
        <h2 className="mb-2 font-extrabold">{x('আমরা কী বিশ্বাস করি', 'What we believe')}</h2>
        {list([
          ['শেখা মানে করে দেখা — তাই প্রতিটি পাঠে কাজ আছে, শুধু পড়া নয়।', 'Learning is doing — every lesson has things to do, not just text.'],
          ['ভুল করা শেখারই অংশ। ইঙ্গিত ধাপে ধাপে আসে, সমাধান দেখা নিষিদ্ধ নয়।', 'Mistakes are part of learning. Hints arrive step by step and looking at a solution is never forbidden.'],
          ['গতি নয়, বোঝাই গুরুত্বপূর্ণ: XP-তে গতির পুরস্কার নেই, কোনো public র‍্যাঙ্কিংও নেই।', 'Understanding matters, not speed: no speed rewards and no public rankings.'],
          ['শিশুর তথ্য শিশুর কাছেই: অ্যাকাউন্ট, tracker, বিজ্ঞাপন — কিছুই নেই।', 'Children’s data stays with the child: no accounts, trackers or ads.'],
        ])}
      </Card>
      <Card>
        <h2 className="mb-2 font-extrabold">{x('এখন কী আছে (সৎ হিসাব)', 'What is in this release (honest status)')}</h2>
        {list([
          [`${s.tracks}টি track, ${s.modules}টি module, ${s.lessons}টি পূর্ণ পাঠ, ${s.activities}টি activity, ${s.questions}টি প্রশ্ন, ${s.projects}টি project।`, `${s.tracks} tracks, ${s.modules} modules, ${s.lessons} complete lessons, ${s.activities} activities, ${s.questions} questions and ${s.projects} projects.`],
          ['আসল Python (Pyodide) ও SQL (SQLite/WebAssembly) তোমার browser-এই চলে।', 'Real Python (Pyodide) and SQL (SQLite/WebAssembly) run in your browser.'],
          ['HTML/CSS/JS playground একটি বন্ধ sandbox-এ চলে।', 'The HTML/CSS/JS playground runs in a locked sandbox.'],
          ['Block coding — আমাদের নিজস্ব সহজ block editor (ট্যাপ বা টেনে আনা)।', 'Block coding with our own simple block editor (tap or drag).'],
          ['Badge, XP, Level, streak, daily/weekly challenge, Assessment ও Progress রিপোর্ট।', 'Badges, XP, levels, streaks, daily/weekly challenges, assessments and a progress report.'],
        ])}
      </Card>
      <Card>
        <h2 className="mb-2 font-extrabold">{x('যা এখনো নেই বা সীমিত', 'What is missing or limited')}</h2>
        {list([
          ['রেকর্ড করা বাংলা কণ্ঠস্বর (voice-over) নেই। “শোনো” বোতাম ডিভাইসের নিজস্ব কণ্ঠ ব্যবহার করে — ডিভাইসে বাংলা কণ্ঠ না থাকলে বাজবে না।', 'There are no recorded Bangla voice-overs. The “Listen” button uses the device’s own voice and will stay silent if the device has no Bangla voice.'],
          ['ওয়েব project-এর স্বয়ংক্রিয় পরীক্ষা কোডের লেখা দেখে (regex ভিত্তিক); সৌন্দর্য বা সৃজনশীলতা মাপে না।', 'Automatic checks for web projects look at the code text (regex based); they do not judge design or creativity.'],
          ['AI Classification একটি ছোট simulation, আসল বড় AI সিস্টেম নয়।', 'The AI classification activity is a small simulation, not a real large AI system.'],
          ['Future Innovators-এর শেষ module (Portfolio) শিগগিরই আসছে।', 'The last Future Innovators module (Portfolio) is coming soon.'],
          ['পূর্ণ offline (PWA) mode ও অন্য ডিভাইসের সাথে স্বয়ংক্রিয় sync নেই — export/import ব্যবহার করো।', 'No full offline (PWA) mode or automatic sync between devices yet — use export/import.'],
          ['স্কোর অনুশীলনের অনুমান; কোনো সনদ নয়।', 'Scores are practice estimates; there are no certificates.'],
        ])}
      </Card>
      <Card>
        <h2 className="mb-2 font-extrabold">{x('সহজে ব্যবহার', 'Accessibility')}</h2>
        {list([
          ['কিবোর্ড দিয়ে চালানো যায়, বড় বোতাম, বড় লেখার সেটিং, কম অ্যানিমেশনের সেটিং।', 'Works with the keyboard, big buttons, a larger-text setting and a reduced-motion setting.'],
          ['রং ছাড়াও আইকন/লেখা দিয়ে ঠিক-ভুল বোঝানো হয়।', 'Correct/incorrect is shown with icons and text, not colour alone.'],
        ])}
      </Card>
      <div className="flex flex-wrap gap-2"><LinkButton to="/paths">{x('শেখা শুরু করো', 'Start learning')}</LinkButton><LinkButton to="/help" tone="ghost">{x('সাহায্য', 'Help')}</LinkButton></div>
    </div>
  );
}
