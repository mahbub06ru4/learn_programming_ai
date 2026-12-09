import type { L } from '@/types';

/**
 * Educational AI simulation — NOT a real trained model.
 * A tiny "nearest neighbour" classifier looks at the labelled training examples the student made
 * and guesses the label of each new item by finding the most similar training example.
 */
export interface Item {
  id: string;
  emoji: string;
  name: L;
  /** feature values 0..10 in the order of DataSet.features */
  f: number[];
  /** the real answer (used only for scoring) */
  truth: 0 | 1;
}
export interface DataSet {
  features: L[];
  classes: [L, L];
  train: Item[];
  test: Item[];
}
const n = (bn: string, en: string): L => ({ bn, en });

export const SETS: Record<'fruit-animal' | 'big-small', DataSet> = {
  'fruit-animal': {
    features: [n('পা আছে?', 'Has legs'), n('মিষ্টি?', 'Sweetness'), n('লোম/পালক?', 'Fur or feathers')],
    classes: [n('ফল 🍎', 'Fruit 🍎'), n('প্রাণী 🐾', 'Animal 🐾')],
    train: [
      { id: 'apple', emoji: '🍎', name: n('আপেল', 'Apple'), f: [0, 8, 0], truth: 0 },
      { id: 'banana', emoji: '🍌', name: n('কলা', 'Banana'), f: [0, 9, 0], truth: 0 },
      { id: 'grapes', emoji: '🍇', name: n('আঙুর', 'Grapes'), f: [0, 9, 0], truth: 0 },
      { id: 'dog', emoji: '🐶', name: n('কুকুর', 'Dog'), f: [10, 0, 9], truth: 1 },
      { id: 'cat', emoji: '🐱', name: n('বিড়াল', 'Cat'), f: [10, 0, 9], truth: 1 },
      { id: 'hen', emoji: '🐔', name: n('মুরগি', 'Hen'), f: [5, 0, 8], truth: 1 },
    ],
    test: [
      { id: 'mango', emoji: '🥭', name: n('আম', 'Mango'), f: [0, 9, 0], truth: 0 },
      { id: 'cherry', emoji: '🍒', name: n('চেরি', 'Cherry'), f: [0, 8, 0], truth: 0 },
      { id: 'cow', emoji: '🐮', name: n('গরু', 'Cow'), f: [10, 0, 7], truth: 1 },
      { id: 'duck', emoji: '🦆', name: n('হাঁস', 'Duck'), f: [5, 0, 8], truth: 1 },
      { id: 'rabbit', emoji: '🐰', name: n('খরগোশ', 'Rabbit'), f: [10, 0, 9], truth: 1 },
      { id: 'watermelon', emoji: '🍉', name: n('তরমুজ', 'Watermelon'), f: [0, 7, 0], truth: 0 },
    ],
  },
  'big-small': {
    features: [n('আকার', 'Size'), n('ওজন', 'Weight'), n('ভারী কি?', 'Heaviness')],
    classes: [n('ছোট 🐜', 'Small 🐜'), n('বড় 🐘', 'Big 🐘')],
    train: [
      { id: 'ant', emoji: '🐜', name: n('পিঁপড়া', 'Ant'), f: [1, 0, 0], truth: 0 },
      { id: 'bee', emoji: '🐝', name: n('মৌমাছি', 'Bee'), f: [1, 0, 0], truth: 0 },
      { id: 'mouse', emoji: '🐭', name: n('ইঁদুর', 'Mouse'), f: [2, 1, 1], truth: 0 },
      { id: 'elephant', emoji: '🐘', name: n('হাতি', 'Elephant'), f: [10, 10, 10], truth: 1 },
      { id: 'whale', emoji: '🐋', name: n('তিমি', 'Whale'), f: [10, 10, 9], truth: 1 },
      { id: 'bear', emoji: '🐻', name: n('ভালুক', 'Bear'), f: [7, 7, 7], truth: 1 },
    ],
    test: [
      { id: 'ladybug', emoji: '🐞', name: n('লেডিবাগ', 'Ladybug'), f: [1, 0, 0], truth: 0 },
      { id: 'giraffe', emoji: '🦒', name: n('জিরাফ', 'Giraffe'), f: [9, 8, 8], truth: 1 },
      { id: 'butterfly', emoji: '🦋', name: n('প্রজাপতি', 'Butterfly'), f: [1, 0, 0], truth: 0 },
      { id: 'hippo', emoji: '🦛', name: n('জলহস্তী', 'Hippo'), f: [8, 9, 9], truth: 1 },
      { id: 'rat', emoji: '🐀', name: n('ধেড়ে ইঁদুর', 'Rat'), f: [2, 1, 1], truth: 0 },
    ],
  },
};

const dist = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));

export type Labels = Record<string, 0 | 1 | undefined>;

/** labels: item id → 0|1 chosen by the student for the training items. Unlabelled items are ignored. */
export function predict(item: Item, train: Item[], labels: Labels): { label: 0 | 1 | null; nearest?: Item; distance?: number } {
  let best: Item | undefined;
  let bd = Infinity;
  for (const t of train) {
    if (labels[t.id] === undefined) continue;
    const d = dist(item.f, t.f);
    if (d < bd) {
      bd = d;
      best = t;
    }
  }
  if (!best) return { label: null };
  return { label: labels[best.id]!, nearest: best, distance: bd };
}

export function accuracy(set: DataSet, labels: Labels) {
  let right = 0;
  const rows = set.test.map((it) => {
    const p = predict(it, set.train, labels);
    const ok = p.label === it.truth;
    if (ok) right++;
    return { item: it, ...p, ok };
  });
  return { right, total: set.test.length, rows };
}

export const correctLabels = (set: DataSet, labels: Labels) => set.train.filter((t) => labels[t.id] === t.truth).length;
