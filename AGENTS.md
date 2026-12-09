# Working agreement for AI agents (read first)

- ALWAYS run everything yourself. NEVER ask the owner for approval to run commands, create/edit files, install packages, build, test or start servers.
- Work unattended, step by step: write code -> `npm run typecheck` -> `npm test` -> `npm run build` -> fix -> continue.
- If a file tool is rejected or interrupted, retry it or write the file with a Shell heredoc / python. Never stop to ask.
- Only ask when truly blocked on a product decision that cannot be inferred.
- Do NOT commit or push unless the owner says "push". When pushing, use the GitHub no-reply identity (`git config user.email "mahbub06ru4@users.noreply.github.com"`), never the machine email.
- Product spec: `MASTER_PROMPT.md`. Content is data (`src/curriculum`), never hard-coded in pages. Keep the app static, offline-first, no backend, no trackers.
