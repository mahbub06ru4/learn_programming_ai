import { Card, PageTitle } from '@/components/common/ui';
import { useI18n } from '@/hooks/useI18n';
import type { L } from '@/types';

const FAQ: [L, L][] = [
  [{ bn: 'কোথা থেকে শুরু করব?', en: 'Where do I start?' }, { bn: 'হোম পাতায় নিজের বয়সের track বেছে নাও, অথবা Assessment কেন্দ্রে Placement quiz দাও। বয়স শুধু পরামর্শ — আগ্রহ অনুযায়ী যেকোনো track-এ যেতে পারো।', en: 'Pick the track for your age on the home page, or take the Placement quiz in the Assessment centre. Age is only a suggestion — you may open any track.' }],
  [{ bn: 'আমার অগ্রগতি কোথায় থাকে?', en: 'Where is my progress saved?' }, { bn: 'শুধু এই ডিভাইসের browser-এ (localStorage)। কোনো সার্ভারে যায় না। তাই Settings থেকে মাঝে মাঝে export করে রাখো।', en: 'Only in this device’s browser (localStorage). Nothing goes to a server, so export a backup from Settings now and then.' }],
  [{ bn: 'অন্য ফোন/কম্পিউটারে চালিয়ে যেতে পারব?', en: 'Can I continue on another phone or computer?' }, { bn: 'হ্যাঁ: পুরনো ডিভাইসে Settings → Export, নতুন ডিভাইসে Settings → Import।', en: 'Yes: Settings → Export on the old device, Settings → Import on the new one.' }],
  [{ bn: 'Python প্রথমবার চলতে এত সময় নেয় কেন?', en: 'Why does Python take a while the first time?' }, { bn: 'আসল Python (Pyodide) তোমার browser-এ ডাউনলোড ও চালু হয় — প্রথমবার কয়েক সেকেন্ড থেকে এক মিনিট লাগতে পারে। এরপর দ্রুত চলে।', en: 'Real Python (Pyodide) is loaded into your browser. The first time it can take several seconds to a minute; later runs are quick.' }],
  [{ bn: 'আমার প্রোগ্রাম থেমে গেল ("৮ সেকেন্ড")', en: 'My program was stopped (“8 seconds”)' }, { bn: 'সম্ভবত loop শেষ হচ্ছে না (যেমন while True)। loop-এর শর্ত আর বদলাচ্ছে কিনা দেখো।', en: 'Probably a loop that never ends (like while True). Check that the loop condition can change.' }],
  [{ bn: 'সমাধান দেখলে কী হয়?', en: 'What happens if I look at the solution?' }, { bn: 'ঠিক আছে! তবে সেটি “নিজে সমাধান” ধরা হয় না, তাই দক্ষতার প্রমাণে যোগ হয় না। আবার চেষ্টা করলে হবে।', en: 'That is fine! It just does not count as “solved by yourself”, so it does not add mastery evidence. Try again to earn it.' }],
  [{ bn: 'XP কি দ্রুত করলে বেশি?', en: 'Do I get more XP for being fast?' }, { bn: 'না। XP পাওয়া যায় বোঝা, চেষ্টা চালিয়ে যাওয়া ও বানানোর জন্য — গতির জন্য নয়। র‍্যাঙ্কিংও নেই।', en: 'No. XP rewards understanding, persistence and creating — not speed. There are no rankings.' }],
  [{ bn: 'স্কোর কি আসল পরীক্ষার মতো?', en: 'Are the scores like a real exam?' }, { bn: 'না। এগুলো অনুশীলনের অনুমান। কোনো সনদ বা সরকারি গ্রেড নয়।', en: 'No. They are practice estimates — not certificates or official grades.' }],
  [{ bn: 'ইন্টারনেট ছাড়া চলবে?', en: 'Does it work offline?' }, { bn: 'এখনো পূর্ণ offline mode (PWA) নেই — coming soon। একবার লোড হলে ধীর ইন্টারনেটে ভালো চলে, কিন্তু প্রথমবার ইন্টারনেট লাগে।', en: 'A full offline mode (PWA) is not available yet — coming soon. After the first load it works well on slow connections, but the first visit needs internet.' }],
];

const GLOSSARY: [string, L][] = [
  ['Algorithm', { bn: 'কোনো কাজ করার ধাপে ধাপে নির্দেশ।', en: 'Step-by-step instructions to do a task.' }],
  ['Bug', { bn: 'প্রোগ্রামের ভুল।', en: 'A mistake in a program.' }],
  ['Debugging', { bn: 'bug খুঁজে ঠিক করা।', en: 'Finding and fixing bugs.' }],
  ['Loop', { bn: 'একই কাজ বারবার করা।', en: 'Repeating the same steps.' }],
  ['Condition', { bn: 'হ্যাঁ/না প্রশ্ন, যেমন “বৃষ্টি হচ্ছে?”', en: 'A yes/no question such as “is it raining?”.' }],
  ['Variable', { bn: 'নাম দেওয়া একটি বাক্স যেখানে মান রাখা যায়।', en: 'A named box that holds a value.' }],
  ['Function', { bn: 'নাম দেওয়া একটি কাজের টুকরো যা আবার ব্যবহার করা যায়।', en: 'A named piece of work you can reuse.' }],
  ['HTML / CSS', { bn: 'HTML পাতার কাঠামো বানায়, CSS সাজায়।', en: 'HTML builds the structure of a page; CSS styles it.' }],
  ['Database / SQL', { bn: 'তথ্য জমা রাখার ব্যবস্থা এবং তাকে প্রশ্ন করার ভাষা।', en: 'A way to store data and the language used to ask it questions.' }],
  ['Binary', { bn: 'শুধু ০ আর ১ দিয়ে সংখ্যা লেখা।', en: 'Writing numbers using only 0 and 1.' }],
  ['Machine learning', { bn: 'উদাহরণ দেখে কম্পিউটারের শেখা।', en: 'A computer learning from examples.' }],
];

export default function HelpPage() {
  const { x, t } = useI18n();
  return (
    <div className="space-y-5">
      <PageTitle emoji="🙋" title={x('সাহায্য', 'Help')} />
      <Card>
        <h2 className="mb-2 text-lg font-extrabold">{x('সচরাচর প্রশ্ন', 'Frequently asked questions')}</h2>
        <div className="divide-y divide-indigo-100">
          {FAQ.map(([q, a], i) => (
            <details key={i} className="group py-2">
              <summary className="cursor-pointer list-none font-bold min-h-10 flex items-center">▸ {t(q)}</summary>
              <p className="pb-2 pl-4">{t(a)}</p>
            </details>
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="mb-2 text-lg font-extrabold">{x('সমস্যা হলে', 'Troubleshooting')}</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>{x('পাতা সাদা বা আটকে গেলে: পাতাটি reload করো (Ctrl/Cmd + R)।', 'Blank or stuck page: reload it (Ctrl/Cmd + R).')}</li>
          <li>{x('Python লোড হচ্ছে না: ইন্টারনেট চালু আছে কিনা দেখো, তারপর reload করো। খুব পুরনো browser-এ Python চলে না — Chrome, Edge, Firefox বা Safari-র নতুন version ব্যবহার করো।', 'Python will not load: check your internet, then reload. Very old browsers cannot run Python — use a recent Chrome, Edge, Firefox or Safari.')}</li>
          <li>{x('অগ্রগতি সংরক্ষণ হচ্ছে না: private/incognito mode বন্ধ করো, অথবা Settings থেকে export করে রাখো।', 'Progress not saving: leave private/incognito mode, or keep an exported backup from Settings.')}</li>
          <li>{x('বাংলা কণ্ঠস্বর শোনা যাচ্ছে না: তোমার ডিভাইসে বাংলা text-to-speech কণ্ঠ নেই হতে পারে — পাঠ পড়েই শেখা যায়।', 'No Bangla voice: your device may not have a Bangla text-to-speech voice — you can still learn by reading.')}</li>
          <li>{x('Block টানা কঠিন লাগছে: পর্দায় block-এ ট্যাপ করেও যোগ করা যায়।', 'Dragging blocks is hard: you can simply tap a block to add it.')}</li>
        </ul>
      </Card>
      <Card>
        <h2 className="mb-2 text-lg font-extrabold">{x('শব্দকোষ', 'Glossary')}</h2>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {GLOSSARY.map(([w, d]) => <div key={w}><dt className="font-bold text-indigo-800">{w}</dt><dd className="text-sm">{t(d)}</dd></div>)}
        </dl>
      </Card>
    </div>
  );
}
