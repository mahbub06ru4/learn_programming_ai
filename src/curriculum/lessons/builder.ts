import type { Activity, DemoFrame, Difficulty, Lesson, LessonProject, Question, TrackId } from '@/types';
import { L } from '../templates';

type P = [string, string];
export interface LessonInput {
  id: string;
  track: TrackId;
  module: string;
  title: P;
  difficulty?: Difficulty;
  minutes?: number;
  objectives: P[];
  why: P;
  explain: P;
  definition: string;
  realLife: P;
  demo: [string, string, string][]; // [visual, bn, en]
  activities: Activity[];
  project: { title: P; brief: P; steps: P[]; kind?: 'in-app' | 'self-check'; activityId?: string; link?: { label: string; url: string } };
  quiz: Question[];
  summary: P[];
  skills: string[];
  tags: string[];
}

const AGE: Record<TrackId, string> = {
  'little-thinkers': '5–7',
  'junior-explorers': '7–9',
  'young-creators': '9–12',
  'future-innovators': '12–16',
};

export function lesson(d: LessonInput): Lesson {
  const demo: DemoFrame[] = d.demo.map(([visual, bn, en]) => ({ visual, caption: L(bn, en) }));
  const project: LessonProject = {
    id: `${d.id}-project`,
    title: L(...d.project.title),
    brief: L(...d.project.brief),
    steps: d.project.steps.map((s) => L(...s)),
    kind: d.project.kind ?? 'self-check',
    activityId: d.project.activityId,
    link: d.project.link,
  };
  return {
    id: d.id,
    trackId: d.track,
    moduleId: d.module,
    title: L(...d.title),
    ageRange: AGE[d.track],
    difficulty: d.difficulty ?? 'easy',
    objectives: d.objectives.map((o) => L(...o)),
    why: L(...d.why),
    explain: L(...d.explain),
    definition: d.definition,
    realLife: L(...d.realLife),
    demo,
    activities: d.activities,
    project,
    quiz: d.quiz,
    summary: d.summary.map((s) => L(...s)),
    skills: d.skills,
    estimatedMinutes: d.minutes ?? 15,
    prerequisites: [],
    tags: d.tags,
  };
}

export const SCRATCHJR = { label: 'ScratchJr (scratchjr.org)', url: 'https://www.scratchjr.org/' };
export const SCRATCH = { label: 'Scratch (scratch.mit.edu)', url: 'https://scratch.mit.edu/' };
