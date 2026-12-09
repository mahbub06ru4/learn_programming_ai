import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'vitest';
import { ACTIVITIES, ASSESSMENTS, LESSONS, MODULES, PROJECTS, QUESTION_BANK, STATS, TEMPLATE_COUNT, TRACKS, lessonsOfModule, questionsForTrack } from '@/curriculum';

// One-off documentation generator (run with GEN_DOCS=1). Keeps docs/CURRICULUM.md in sync with the data.
test.skipIf(!process.env.GEN_DOCS)('generate docs/CURRICULUM.md', () => {
  const s = STATS();
  const out: string[] = [];
  out.push('# Curriculum', '', '_This file is generated from the curriculum data (`src/curriculum`). Regenerate with `GEN_DOCS=1 npx vitest run tests/gen-docs.test.ts`._', '');
  out.push('## At a glance', '', '| Item | Count |', '|---|---|');
  out.push(`| Tracks | ${s.tracks} |`, `| Modules | ${s.modules} |`, `| Complete lessons | ${s.lessons} |`, `| Activities (inside lessons) | ${s.activities} |`, `| Activity templates (kinds) | ${TEMPLATE_COUNT} |`, `| Assessment / quiz questions | ${s.questions} |`, `| Lesson mini-projects | ${LESSONS.length} |`, `| Gallery projects | ${PROJECTS.length} |`, `| Assessments (placement, diagnostics, module tests, finals, debugging) | ${ASSESSMENTS.length} |`, '');
  out.push('Every lesson has: goals, why it matters, a Bangla explanation, an English definition, a real-life example, a step-through visual demo, activities (explore → guided → independent), a mini project, a knowledge check, a summary and mapped skills.', '');
  for (const t of TRACKS) {
    out.push(`## ${t.emoji} ${t.name.en} (ages ${t.ageRange})`, '', t.summary.en, '', `**Outcome:** ${t.outcome.en}`, '', `Lessons: ${LESSONS.filter((l) => l.trackId === t.id).length} · Questions: ${questionsForTrack(t.id).length}`, '');
    for (const m of MODULES.filter((x) => x.trackId === t.id)) {
      const ls = lessonsOfModule(m.id);
      out.push(`### ${m.title.en}${m.comingSoon ? ' — _coming soon_' : ''}`, '', `Topics: ${m.topics.join(', ')}`, '');
      if (!ls.length) out.push('_No separate lessons yet._', '');
      for (const l of ls) out.push(`- **${l.id}** ${l.title.en} — ${l.activities.length} activities, ${l.quiz.length} quiz questions, ~${l.estimatedMinutes} min, project: ${l.project.title.en}`);
      if (ls.length) out.push('');
    }
  }
  out.push('## Gallery projects', '');
  for (const p of PROJECTS) out.push(`- **${p.id}** (${p.trackId}, ${p.env}) ${p.title.en}`);
  out.push('', '## Activity kinds in use', '');
  const kinds = new Map<string, number>();
  ACTIVITIES.forEach((a) => kinds.set(a.kind, (kinds.get(a.kind) ?? 0) + 1));
  for (const [k, n] of [...kinds].sort()) out.push(`- ${k}: ${n}`);
  out.push('', `Total questions in the bank: ${QUESTION_BANK.length}.`, '');
  writeFileSync(resolve(__dirname, '../docs/CURRICULUM.md'), out.join('\n'));
  console.log(JSON.stringify(s));
});
