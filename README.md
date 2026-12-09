# SkillDev Academy

An interactive, bilingual (বাংলা + English) coding, computational-thinking and AI learning app for children aged 5–16 in Bangladesh.

- **Static site** — React + TypeScript + Vite + Tailwind. No backend, no accounts, no trackers, no paid APIs.
- **Runs in the browser** — real Python (Pyodide in a Web Worker), SQL (SQLite via sql.js/WebAssembly), a sandboxed HTML/CSS/JS playground and a block-coding maze/robot editor.
- **Private** — all progress is stored in the browser's `localStorage`; export/import a JSON backup from Settings.
- **Deployable to GitHub Pages** — `HashRouter` and a relative `base`, so it works at `user.github.io/<repo>/` without server rewrites.

## What is in this release

| | |
|---|---|
| Tracks | Little Thinkers (5–7), Junior Explorers (7–9), Young Creators (9–12), Future Innovators (12–16) |
| Content | 48 complete lessons (12 per track), 145 activities across 14 activity kinds, 173 quiz questions, 48 lesson mini-projects + 12 gallery projects, 37 assessments |
| Pages | Home, About, Learning Paths, 4 track pages, Roadmap, Dashboard, Lesson Player, Playground, Games & Challenges, Project Gallery, Assessment Center, Progress Report, Parent View, Settings, Help |
| Engines | block coding, Python (Pyodide), SQL (sql.js), web preview sandbox, rule-based robot simulator, tiny AI classifier simulator, assessment & mastery engine |
| Learning model | hints → attempts → "I'm stuck" → solution; XP rewards understanding and persistence (never speed); 4-evidence mastery; badges; streaks; daily + weekly challenges; no public leaderboards |

See [docs/CURRICULUM.md](docs/CURRICULUM.md) for the full lesson list (generated from the data).

## Honest limits

- **No recorded voice-overs.** The audio manifest (`src/curriculum/audio-manifest.ts`) is empty. The "Listen" button uses the device's own text-to-speech voice and says so; if the device has no Bangla voice it stays silent.
- **Web-project checks are text based** (regex / DOM-text), so they verify that required tags/properties exist, not that a page looks good.
- **The AI classifier is a small simulation**, not a real large AI model.
- **Scores are practice estimates**, not official grades or certificates.
- **Not yet available:** the Portfolio module of Future Innovators ("coming soon"), a full offline/PWA mode and automatic sync between devices.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm test           # validates all content with the real engines
npm run build      # output in dist/
npm run preview
```

`predev`, `prebuild` and `pretest` run `scripts/copy-runtimes.mjs`, which copies the self-hosted Pyodide runtime and the sql.js WebAssembly files from `node_modules` into the git-ignored `public/pyodide` and `public/sql`, so no student code or runtime is ever fetched from a third-party server.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Curriculum](docs/CURRICULUM.md)
- [Content guidelines](docs/CONTENT_GUIDELINES.md)
- [Deployment (GitHub Pages)](docs/DEPLOYMENT.md)
- [Contributing](docs/CONTRIBUTING.md)

## Privacy

No analytics, cookies, ads, fonts from CDNs or external requests at runtime. Fonts are self-hosted. The HTML preview runs in an `<iframe sandbox="allow-scripts">` (no same-origin access) with a restrictive Content-Security-Policy.
