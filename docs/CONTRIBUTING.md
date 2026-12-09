# Contributing

## Setup

```bash
npm install
npm run dev
npm run typecheck && npm test
```

Keep `npm run typecheck`, `npm test` and `npm run build` green before opening a pull request.

## Add a lesson

1. Open the track file in `src/curriculum/lessons/` (e.g. `young-creators.ts`) and append a lesson built with the helpers in `builder.ts` / `templates.ts`. Copy a neighbouring lesson as a pattern.
2. Use a new, unique id (`yc-13`) and an existing `moduleId` from `src/curriculum/tracks.ts` (or add a module).
3. Add activities (any of the 14 kinds), at least one hint each, an independent challenge, a mini-project and quiz questions with explanations.
4. Run `npm test`. The content tests validate structure and bilingual text, and run every reference solution (Python, SQL, web checks, mazes) through the real engines.
5. Update `docs/CURRICULUM.md` with `GEN_DOCS=1 npx vitest run tests/gen-docs.test.ts` and mention the change in the README counts if they changed.

## Add a gallery project

Add an entry to `src/curriculum/projects.ts` (`env`: `web | python | blocks | sql | sim`). For `web`, add `checks`; for `python`, add `pythonMustContain`. The test suite makes sure a starter does not already pass its checks.

## Add questions

Append to the track arrays in `src/curriculum/assessments/question-bank.ts` using the `q()` helper (prompt, options, answer index, explanation, skill id, difficulty).

## Add a new activity kind

1. Add the type to `src/types/index.ts` (`Activity` union).
2. Add its body component in `src/components/activities/` and the `case` in `ActivityRunner.tsx`.
3. Add engine logic under `src/engines/` with tests.

## Rules of the road

- Never rename a skill id or a storage key (`skilldev.progress.v1`).
- Do not add network calls, analytics or third-party scripts.
- Learner-facing text must be bilingual and follow [CONTENT_GUIDELINES.md](CONTENT_GUIDELINES.md).
- Keep accessibility: labels on controls, 44 px touch targets, keyboard operable, colour is never the only signal.
