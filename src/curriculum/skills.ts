import type { Skill } from '@/types';

const s = (id: string, bn: string, en: string, tag: string): Skill => ({ id, label: { bn, en }, tag });

export const SKILLS: Skill[] = [
  // Little Thinkers
  s('devices', 'ডিভাইস চেনা', 'Knowing devices', 'basics'),
  s('input-output', 'Input ও Output', 'Input and output', 'basics'),
  s('hardware-software', 'Hardware ও Software', 'Hardware and software', 'basics'),
  s('safe-tech', 'নিরাপদ প্রযুক্তি-অভ্যাস', 'Safe technology habits', 'cyber'),
  s('instructions', 'নির্দেশ অনুসরণ', 'Following instructions', 'sequence'),
  s('directions', 'দিক ও নির্দেশনা', 'Directions', 'sequence'),
  s('ordering', 'ধাপ সাজানো', 'Ordering steps', 'sequence'),
  s('patterns', 'প্যাটার্ন চেনা', 'Pattern recognition', 'logic'),
  s('cause-effect', 'কারণ ও ফলাফল', 'Cause and effect', 'logic'),
  s('unplugged', 'Unplugged coding', 'Unplugged coding', 'sequence'),
  s('scratchjr', 'ScratchJr ধারণা', 'ScratchJr ideas', 'scratch'),
  s('storytelling', 'গল্প বানানো', 'Interactive storytelling', 'scratch'),
  // Junior Explorers
  s('decomposition', 'Decomposition', 'Decomposition', 'logic'),
  s('abstraction', 'Abstraction', 'Abstraction', 'logic'),
  s('algorithms', 'Algorithm', 'Algorithms', 'logic'),
  s('sequence', 'Sequence', 'Sequence', 'sequence'),
  s('loops', 'Loop', 'Loops', 'loops'),
  s('conditions', 'Condition', 'Conditions', 'logic'),
  s('variables', 'Variable', 'Variables', 'variables'),
  s('events', 'Event ও broadcast', 'Events and broadcast', 'scratch'),
  s('scratch-basics', 'Scratch মৌলিক', 'Scratch basics', 'scratch'),
  s('coordinates', 'Coordinates', 'Coordinates', 'scratch'),
  s('game-design', 'Game বানানো', 'Game design', 'scratch'),
  s('debugging', 'Debugging', 'Debugging', 'debug'),
  // Young Creators
  s('flowcharts', 'Flowchart', 'Flowcharts', 'logic'),
  s('pseudocode', 'Pseudocode', 'Pseudocode', 'logic'),
  s('nested-logic', 'Nested loop/condition', 'Nested loops and conditions', 'loops'),
  s('lists-clones', 'List ও Clone', 'Lists and clones', 'scratch'),
  s('custom-blocks', 'Custom block', 'Custom blocks', 'scratch'),
  s('html', 'HTML', 'HTML', 'web'),
  s('css', 'CSS', 'CSS', 'web'),
  s('python-basics', 'Python মৌলিক', 'Python basics', 'python'),
  s('python-logic', 'Python condition ও loop', 'Python conditions and loops', 'python'),
  s('python-functions', 'Python function ও list', 'Python functions and lists', 'python'),
  // Future Innovators
  s('binary', 'Binary সংখ্যা', 'Binary numbers', 'cs'),
  s('internet', 'Internet ও client-server', 'Internet and client-server', 'cs'),
  s('python-input', 'Python input ও type', 'Python input and types', 'python'),
  s('python-data', 'Python data structure', 'Python data structures', 'python'),
  s('algorithms-sorting', 'Searching ও sorting', 'Searching and sorting', 'algorithms'),
  s('web-layout', 'HTML/CSS layout', 'HTML/CSS layout', 'web'),
  s('javascript', 'JavaScript ও DOM', 'JavaScript and the DOM', 'web'),
  s('machine-learning', 'Machine learning ধারণা', 'Machine learning ideas', 'ai'),
  s('ai-responsible', 'AI সীমাবদ্ধতা ও দায়িত্ব', 'AI limits and responsibility', 'ai'),
  s('cyber-safety', 'Cyber safety', 'Cyber safety', 'cyber'),
  s('sql', 'SQL ও ডেটাবেস', 'SQL and databases', 'data'),
  s('robotics', 'Robotics ও IoT', 'Robotics and IoT', 'robotics'),
];

export const skillById = (id: string) => SKILLS.find((x) => x.id === id);
