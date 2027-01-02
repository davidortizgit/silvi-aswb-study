# Silvi's ASWB study system

This repo is Silvi's study system for the ASWB Bachelors exam and the Texas Social Work Jurisprudence Exam.

- Silvi studies on the website: `module.html#<CODE>` plays `content/modules/<CODE>.json` step by step (reading timer, step quizzes, final quiz). Format and authoring rules: `STUDY_ENGINE.md`.
- Progress is kept in the browser and synced online by `sync.js` to `sync.json` on the `progress` branch (needs a repo-scoped token per device, `#sync=<token>`). The home page also merges `progress.json` from main.
- Website: GitHub Pages at https://davidortizgit.github.io/silvi-aswb-study/
- Topic ids and titles live in `index.html` (`D` and `TX` arrays); keep module files in step with them.
- Build plan and pending work: GitHub issues in this repo.
