# Content guidelines

## Voice and language

- Every learner-facing string is bilingual: `L(bn, en)`. Explanations are in simple Bangla; technical terms (variable, loop, HTML …) stay in English inside the Bangla sentence.
- Little Thinkers (5–7): one idea per screen, very short sentences, pictures/emoji first, no typing.
- Junior Explorers (7–9): short instructions, blocks and visual puzzles, first gentle text.
- Young Creators (9–12): real Python/HTML/CSS with scaffolding (fill-in → write).
- Future Innovators (12–16): longer tasks, SQL, JavaScript, responsive design, AI ideas and ethics, cyber safety.
- Use Bangladeshi context: taka, Dhaka/Chattogram/Sylhet, cricket, rickshaws, rice, local names. Avoid stereotypes and avoid real people's full names, schools or addresses.

## Lesson checklist (enforced by tests where possible)

1. Objectives, why it matters, explanation (bn + en), English definition, real-life example, demo frames.
2. At least one `explore`/`guided` and one `independent` activity.
3. Every activity has a title, prompt and **at least one hint** (best: 2–3, from nudge to near-answer).
4. Python/SQL/web/maze activities include a **reference solution** that passes its own checks.
5. A mini-project (`in-app` with an activity, or `self-check` steps) and a 2+ question knowledge check with explanations for every answer.
6. Skills mapped to ids that exist in `src/curriculum/skills.ts`. **Never rename a skill id**: progress is stored under it on students' devices.

## Pedagogy

- Praise effort and bugs found. Never use shaming wording ("wrong!", "you failed").
- Hints guide; they do not just give the answer. Solutions are always reachable ("I'm stuck") and recorded as *reviewed*.
- Never reward speed. No timers on learning content.
- Mastery needs concept + practice + independent + project evidence.

## Safety and honesty

- No personal data in examples (full names, addresses, phone numbers, school names). Profile-type projects remind children to leave these out.
- Cyber-safety scenarios must teach: don't share personal info, tell a trusted adult, strong passwords, think before you click.
- AI content is explained as "learning from examples"; state limits (bias, mistakes, needs people).
- Do not claim features that do not exist; mark them "coming soon".
- Scores are practice estimates.

## Originality

All text, questions and activities are written for this project. Link to external platforms (e.g. Scratch) only through an official URL in `project.link`; never embed or copy their content.

## Adding things

See [CONTRIBUTING.md](CONTRIBUTING.md) for the exact steps to add a lesson, a question or a project.
