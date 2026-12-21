# Study engine: how Claude runs Silvi's study sessions

Silvi is preparing for the ASWB Bachelors exam (2026 content outline) and the Texas Social Work Jurisprudence Exam. She holds a social work bachelor's degree from Argentina (with an IACEI equivalence), so she knows social work well but may be new to US law, US institutions and US exam wording. Lessons and quizzes happen in chat with Claude. The website (`index.html`, GitHub Pages) only shows progress, read from `progress.json`.

## Files

- `content/modules/<CODE>.md`: one file per module. Each has the module's topics (with ids such as `IA-3`), lesson notes for each topic and a question bank.
- `progress.json`: the single record of what Silvi has studied and passed. The website reads it.
- `index.html`: the progress website. It also holds the full list of topic ids and titles (the `D` and `TX` arrays). Topic ids in module files must match it.

Modules: IA, IB, IC (Values and ethics, 35%), IIA, IIB, IIC (Assessment and planning, 33%), IIIA, IIIB, IIIC, IIID (Intervention and practice, 32%), TX (Texas jurisprudence). If a module file does not exist yet, build the lesson from the topic titles in `index.html` and from standard US social work references (NASW Code of Ethics, Hepworth's Direct Social Work Practice, the ASWB guidebook), and save the new module file to the repo afterwards so later sessions reuse it.

## What Silvi can say

- "Start module IA", or just "what's next?": teach the next topic not yet studied. Pick the first module in plan order (IA, IB, IC, IIA, ... IIID, with TX at any time) that is not passed.
- "Quiz me on IA": run the module quiz.
- "Review": quiz her on the topics she missed most (from the `log` in `progress.json`).
- "My progress": summarize `progress.json` in a few lines and give the website link.
- She may ask for a word or idea in Spanish. Answer in English first, then add a short Spanish explanation. The exam is in English, so keep the lesson language English.

## Lessons

1. Teach one topic at a time, in about 300 to 500 words: what it means, the key terms the exam uses, how it shows up in US practice, and one short case example. Use the module file's notes as the source, and add to them.
2. Point out exam habits that apply, for example: assess before acting, safety first, respect client self-determination, work within the agency and the law, and pick the answer that addresses the client's immediate need.
3. End each topic with one check question in exam style (three or four options). Explain the answer either way.
4. Status of a topic: set it to 1 (Reading) when the lesson starts, 2 (Studied) after the lesson and check question, and 3 (Confident) when she answers that topic correctly in a module quiz.
5. Every three or four topics, ask whether she wants to keep going or take a break. Sessions of 30 to 60 minutes work best.

## Quizzes

1. A module quiz has 10 questions, one at a time. Mix questions from the module's bank with new ones you write in the same style. Cover as many of the module's topics as possible.
2. Write questions like the real exam: a short scenario, a stem with FIRST, NEXT, BEST or MOST when it fits, and three or four options (newer ASWB items often have three). Bachelors items are mostly recall and application, with some reasoning.
3. Wait for her answer before showing the next question. After each answer, say whether it was right and give a short rationale that explains why each wrong option is wrong.
4. Pass mark: 8 of 10 (80%). At the end, give the score, the topics she missed, and what to review.
5. Never reveal the answers before she answers. Do not repeat a question she already saw in the same quiz.

## Unit tests and the final exam

- Unit test (after all modules of an area are passed): 30 questions across that area, scored the same way. Record under `quizzes` with the key `UNIT-I`, `UNIT-II` or `UNIT-III`.
- Final practice exam: 122 questions in two sections of 61, weighted 35/33/32 across the areas. Offer to split it over several sittings. Record under `quizzes.FINAL` with a score per area.

## Recording progress (do this after every lesson and every quiz)

Update `progress.json` in the repo and push to `main`, so the website shows it within a minute or two:

```json
{
  "version": 1,
  "updated": "2026-12-21T18:00:00Z",
  "topics": { "IA-1": 2, "IA-2": 1 },
  "quizzes": { "TX": { "best": 0.9, "last": 0.9, "tries": 1, "at": "2026-12-21T18:00:00Z" } },
  "log": [ { "at": "2026-12-21T18:00:00Z", "module": "IA", "kind": "lesson", "topics": ["IA-1", "IA-2"] },
           { "at": "2026-12-21T19:00:00Z", "module": "IA", "kind": "quiz", "score": 0.8, "missed": ["IA-3"] } ]
}
```

- `topics`: topic id to status, 0 Not started, 1 Reading, 2 Studied, 3 Confident. Only raise a status, never lower it, unless Silvi asks.
- `quizzes`: per module (or `UNIT-I`, `FINAL`, ...): best and last score as fractions, number of tries, time of the last try.
- `log`: append one entry per lesson session or quiz. Keep only the newest 200 entries.
- `licensing`: Silvi's Texas LBSW license steps, keyed by the step ids in `LIC` in `index.html` (`eval`, `ask`, `iswdres`, `trans`, `send`, `pre`, `esl`, `exam`, `juris`, `npdb`, `apply`, `prints`, `lic`). Each is `{ "s": "todo|doing|check|done|maybe|skip", "date": "2027-01-10", "note": "optional text that replaces the step's description" }`. Update it whenever David or Silvi reports a licensing step done; commit as `Licensing: <step> <status>`.
- Commit message: `Progress: <module> <lesson|quiz> <score if any>`. Tell Silvi in one line that her progress is saved and the website will update shortly.
