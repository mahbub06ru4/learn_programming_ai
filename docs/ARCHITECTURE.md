# Architecture

## Stack

Vite 8 · React 19 · TypeScript (strict) · Tailwind 4 · react-router-dom 7 (`HashRouter`) · CodeMirror 6 · Pyodide · sql.js · vitest.

## Layout

```
src/
  app/App.tsx                 routes (lazy-loaded pages) inside <Layout/>
  pages/                      one file per page (Home, Paths, TrackPage, Roadmap, Dashboard,
                              LessonPlayer, Playground, Games, Projects, Assessments, Report,
                              Parent, Settings, Help, About)
  components/
    common/                   ui kit, Layout, Quiz, Speak, CodeEditor, Toasts
    activities/               ActivityShell + the 14 activity kinds
    blocks/                   block editor, maze board, MazeRunner
    playground/labs.tsx       PythonLab, WebLab, SqlLab
  curriculum/                 PURE DATA (tracks, modules, skills, lessons, projects, questions)
  engines/                    pure logic, testable in Node
    block-coding/ python/ sql/ web-playground/ assessment/ progress/ sim/ ai/
  store/progress.ts           the single localStorage-backed store
  hooks/useI18n.ts            language helper: x(bn,en), t({bn,en}), lang
  types/index.ts              all shared types
tests/                        content + engine + runtime tests
scripts/copy-runtimes.mjs     copies pyodide / sql.js wasm to public/
```

## Principles

1. **Curriculum is data.** Lessons, activities, questions and projects are plain TypeScript objects typed by `src/types`. The UI renders any of them; adding a lesson never needs UI code.
2. **Engines are pure.** Everything that decides "is this right?" lives in `src/engines` and is unit tested with the real thing (Pyodide under Node, real sql.js, the block interpreter).
3. **One store.** `src/store/progress.ts` holds one JSON document (`skilldev.progress.v1`), saved to `localStorage` with a debounce, validated by `sanitize()` on load/import, and exposed with `useProgress(selector)`. Skill / progress keys are never renamed.
4. **Offline by construction.** No network calls at runtime; Pyodide and SQL wasm are self-hosted in `public/`.

## Python

`engines/python/client.ts` owns a single Web Worker (`py.worker.ts`) that loads Pyodide from `public/pyodide`. `runPython(code, inputs, timeoutMs, echo)`:

- `input()` is replaced with a scripted reader (values come from the "Inputs" box or from tests); with `echo=true` it prints prompts and typed values like a terminal, with `echo=false` (automated checks) only the program's own prints appear.
- Each run uses a fresh namespace.
- After 8 s the worker is terminated (infinite loops) and restarted on the next run.
- Errors are explained in Bangla/English by `explainPythonError`.

## Web playground

`buildSrcDoc` produces a document with a CSP meta tag; the iframe uses `sandbox="allow-scripts"` and **no** `allow-same-origin`, so student code cannot read the app's storage or reach the network. `runWebChecks` evaluates lesson/project checks (`html-has`, `css-has`, `js-has`, `text-in-tag`, `css-prop`) against the code text — deliberately simple and honestly labelled in the UI.

## Block coding

A custom tap-or-drag block editor was written instead of embedding Blockly: it is smaller, works well with touch on low-end phones, can be fully translated into Bangla and has no external assets. The interpreter (`runProgram`) is deterministic, numbers blocks in reading order (to highlight the failing block), limits steps, supports `repeat`, `until`, `if`, stars and a maximum block count. `generateMaze` creates perfect mazes from a seed and `solveMaze` (BFS) produces reference solutions used by tests and by the "shortest path" tool.

## Activity model

14 kinds: `sequence, choice (standard / true-false / cyber), match, sort, maze, bug, predict, python, web, sql, classify, rules, binary, trace`. Roles: `explore`, `guided`, `independent`. `ActivityShell` provides the prompt, progressive hints (an automatic nudge after every second wrong attempt), attempt counting, "I'm stuck" → confirm → solution (recorded as *reviewed*, not *solved*), and records the result via `actions.recordActivity`.

## Progress and mastery

- XP: first solve 10 (+5 if understood immediately, +5 for persistence), lesson 30, project 40, quiz 5/15/25 — no speed component.
- Lesson stars: 1 (completed) + 1 (quiz ≥ 80%) + 1 (every activity solved without looking at the solution).
- A **skill** is mastered only with four kinds of evidence: concept (quiz ≥ 60%), practice, independent challenge and a project. Multiple-choice alone cannot master a practical skill.
- Adaptive practice: the Games centre keeps `practice.tier` (0–2); three clean solves in a row raise it, three misses lower it.

## Speech

`Speak` plays a recording if `AUDIO_MANIFEST` has one for the key, otherwise uses the browser's `speechSynthesis` and labels it "device voice". If no voice exists for the language the button is disabled with an explanation.

## Testing

`tests/content.test.ts` checks structure, bilingual completeness, hints, and per-track minimums; `tests/runtime.test.ts` and `tests/engines.test.ts` run every Python/SQL/web/maze reference solution through the real engines. Run `npm test`.
