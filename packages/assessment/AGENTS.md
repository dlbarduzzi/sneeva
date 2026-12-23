# @sneeva/assessment

Assessment content (questions, red flags, modules) and the rules engine that walks it. Used by `@sneeva/api`; the server decides every next step and the app only renders it. Blocked in mobile by ESLint.

## Public surface

- `@sneeva/assessment/content-schema`: `contentSetSchema` and its types (`ContentSetSchema`, `QuestionSchema`, `ConditionSchema`, `RedFlagSchema`, `ModuleSchema`, `MessageSchema`, `SafetyNetSchema`, `UrgencySchema`, `VideoSchema`), `AnswerValue`, `Answers`
- `@sneeva/assessment/engine`: `getNextStep`, `validateAnswer`, `getProgress`, `pruneAnswers`, `buildResult`, `getMessages`, `getActivePath`, `getQuestion`, `evaluateCondition`
- `@sneeva/assessment/registry`: `resolveContent({ region, appVersion, allowDraft })`, `getContent(id, version)`, `listContent()`

## Rules

- Depends on `zod` only, and stays platform-neutral: no Node types or APIs, no DB.
- What the content asks, why it stops, its sources and open review questions: `docs/assessment-content.md`. Keep it in step with the content.
- Content lives in `src/content/<area>-v<version>.ts` (one set can cover several `regions`, e.g. both knees), written with the helpers in `src/conditions.ts`, typed with `satisfies ContentSetSchema`, and is registered in `src/registry.ts`. Loading parses it with Zod and runs `checkContent` (`src/integrity.ts`); a bad file throws at startup.
- Content is immutable once shipped: change it by adding a new version, and keep old versions registered so assessments pinned to them still load.
- List questions in flow order. Every `goto` points to a later question or `"end"`, and the last `next` rule has no `when`. That is how the check rules out cycles and paths that never end.
- A comparison on an unanswered question is `false`, so `not` of it is `true`. A red flag that matches with no answers is rejected.
- Condition ops per question type: single choice `eq`/`neq`/`in` (option IDs); multi choice `includes`; pain scale `eq`/`neq`/`gte`/`lte` (0–10); yes/no `eq`/`neq` (boolean).
- Red flags are checked against the active path after every answer, before branching. The most urgent match wins (`emergency`, `same_day`, `see_doctor`), then content order.
- `screeningEndsAt` names the last safety question. Until it is answered only `emergency` flags stop the assessment, so a milder flag can't hide an emergency that hasn't been asked about. It can't be skippable, and `emergency` flags may only use questions up to it.
- `messages` (`insight` or `follow_up`), `safetyNet` and module `body` are optional: v1 content has none.
- Exercise clips: `body.videos` lists one `{ title, file? }` per movement; without `file` the app shows a placeholder. How to add one: `docs/exercise-videos.md`.
- Every content set needs a fallback module rule (no `when`), so every finished path gets modules.
- `status: draft` content is served only when `allowDraft` is set (dev). `minAppVersion` is `MAJOR.MINOR.PATCH`; an unparseable app version resolves to no content.
- Copy follows the wellness rules: plain words, no condition names, no promised outcomes, "recommended modules", referrals say "see a doctor" and never why. Content IDs (e.g. `cauda_equina`) are internal and never shown.

## Tests

The tests here are permanent (unlike the rest of the repo): integrity of every registered content set, every red flag, result scenarios and seeded random runs of each launch set (`scenarios.test.ts`), pruning and answer validation. Update them when content changes.
