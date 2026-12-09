import type { L } from '@/types';

/**
 * Browser simulations for robotics / IoT lessons. The student chooses a rule ("IF sensor ⟨op⟩ value THEN actuator")
 * and the simulator checks it against test situations. No hardware needed.
 */
export type Op = '<' | '>';
export interface Rule {
  op: Op;
  value: number;
}
export interface Situation {
  label: L;
  reading: number;
  /** what the actuator SHOULD do */
  expected: boolean;
}
export interface SimDef {
  id: 'plant' | 'traffic' | 'obstacle';
  title: L;
  sensor: L;
  unit: string;
  min: number;
  max: number;
  step: number;
  /** actuator labels [on, off] */
  actuator: [L, L];
  emoji: [string, string];
  situations: Situation[];
  /** the rule that solves it (verified by tests) */
  solution: Rule;
  idea: L;
}
const n = (bn: string, en: string): L => ({ bn, en });

export const SIMS: Record<SimDef['id'], SimDef> = {
  plant: {
    id: 'plant',
    title: n('স্বয়ংক্রিয় গাছে পানি দেওয়া', 'Automatic plant watering'),
    sensor: n('মাটির আর্দ্রতা', 'Soil moisture'),
    unit: '%',
    min: 0,
    max: 100,
    step: 5,
    actuator: [n('পাম্প চালু 💧', 'Pump ON 💧'), n('পাম্প বন্ধ', 'Pump OFF')],
    emoji: ['🌱💧', '🌿'],
    situations: [
      { label: n('শুকনো মাটি', 'Dry soil'), reading: 10, expected: true },
      { label: n('একটু শুকনো', 'A little dry'), reading: 30, expected: true },
      { label: n('ঠিকঠাক ভেজা', 'Nicely moist'), reading: 55, expected: false },
      { label: n('খুব ভেজা', 'Very wet'), reading: 85, expected: false },
    ],
    solution: { op: '<', value: 40 },
    idea: n('গাছের মাটি শুকনো হলে পাম্প চালু হবে। কত %-এর নিচে চালু করবে?', 'Turn the pump on when the soil is dry. Below what % should it start?'),
  },
  traffic: {
    id: 'traffic',
    title: n('স্মার্ট ট্রাফিক লাইট', 'Smart traffic light'),
    sensor: n('অপেক্ষমাণ গাড়ি', 'Waiting cars'),
    unit: '',
    min: 0,
    max: 20,
    step: 1,
    actuator: [n('সবুজ আলো 🟢', 'Green light 🟢'), n('লাল আলো 🔴', 'Red light 🔴')],
    emoji: ['🚗🟢', '🛑🔴'],
    situations: [
      { label: n('রাস্তা ফাঁকা', 'Empty road'), reading: 0, expected: false },
      { label: n('২টি গাড়ি', '2 cars'), reading: 2, expected: false },
      { label: n('৮টি গাড়ি', '8 cars'), reading: 8, expected: true },
      { label: n('১৫টি গাড়ি', '15 cars'), reading: 15, expected: true },
    ],
    solution: { op: '>', value: 4 },
    idea: n('অনেক গাড়ি দাঁড়িয়ে থাকলে সবুজ আলো জ্বলবে। কয়টির বেশি হলে সবুজ করবে?', 'When many cars are waiting, show green. More than how many cars?'),
  },
  obstacle: {
    id: 'obstacle',
    title: n('বাধা শনাক্তকারী রোবট', 'Obstacle-detecting robot'),
    sensor: n('সামনের দূরত্ব', 'Distance ahead'),
    unit: 'cm',
    min: 0,
    max: 100,
    step: 5,
    actuator: [n('থামো ✋', 'STOP ✋'), n('এগোও ➡️', 'Go ➡️')],
    emoji: ['🤖✋', '🤖➡️'],
    situations: [
      { label: n('দেয়ালের একদম কাছে', 'Right at the wall'), reading: 5, expected: true },
      { label: n('কাছে', 'Close'), reading: 15, expected: true },
      { label: n('নিরাপদ দূরত্ব', 'Safe distance'), reading: 60, expected: false },
      { label: n('অনেক দূরে', 'Far away'), reading: 95, expected: false },
    ],
    solution: { op: '<', value: 25 },
    idea: n('দূরত্ব কম হলে রোবট থামবে। কত cm-এর কম হলে থামবে?', 'Stop when the distance is small. Less than how many cm?'),
  },
};

export const applyRule = (r: Rule, reading: number) => (r.op === '<' ? reading < r.value : reading > r.value);

export function evaluateRule(sim: SimDef, rule: Rule) {
  const rows = sim.situations.map((s) => {
    const out = applyRule(rule, s.reading);
    return { s, out, ok: out === s.expected };
  });
  return { rows, pass: rows.every((r) => r.ok), good: rows.filter((r) => r.ok).length };
}
