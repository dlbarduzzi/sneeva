# @sneeva/db

Drizzle ORM (`drizzle-orm` 0.x, `drizzle-kit`) on node-postgres (`pg`). Same driver locally (Docker) and in production (Neon, pooled URL).

## Public surface

- `@sneeva/db/client`: `db`, `type Database`
- `@sneeva/db/schema`: every table (re-exports `src/schemas/*`)
- `@sneeva/db/env`: `DATABASE_URL`

## Schema

- One file per area in `src/schemas/` (`assessment.ts`, `auth.ts`, `rate-limit.ts`); add new files to the re-exports in `src/schema.ts`.
- `casing: "snake_case"` in both the client and `drizzle.config.ts`: write camelCase in TS, get snake_case columns.
- IDs are `uuid` with `gen_random_uuid()`. Timestamps are `timestamp(..., { withTimezone: true })` (`timestamptz`); plain `timestamp` is read as process-local time by node-postgres.
- Every table owned by a user references `user.id` with `onDelete: "cascade"`, so deleting the account deletes the data.
- `assessment`: at most one `in_progress` row per user and region (partial unique index). Check constraints tie `finishedAt` to a finished status and `redFlagId` to `red_flagged`, so set them in the same update as `status`. `assessment_answer.value` is the raw answer as `jsonb` (one row per question, primary key `(assessmentId, questionId)`); never log it.
- `src/schemas/auth.ts` was generated once by the better-auth CLI and is now **maintained by hand**. New auth tables or columns (plugins, Apple sign-in) are written by hand to match what better-auth expects.

## Migrations

Always **generate, review the SQL, then migrate**. There's no `push` script.

```bash
pnpm db:up          # local Postgres (root compose.yaml, data in .local/docker/postgres)
pnpm db:generate    # writes packages/db/migrations/NNNN_*.sql
pnpm db:migrate     # applies to the DB in packages/db/.env
pnpm db:studio
```

- Commit the generated SQL and `migrations/meta`. CI fails if the schema changed without a migration.
- `migrations/**` is drizzle-kit output: don't edit applied migrations, and it's ignored by ESLint.
- Production: `pnpm --filter @sneeva/db migrate:prod` reads `packages/db/.env.production` (the direct, non-pooled Neon URL). Run it **before** deploying code that needs the new schema. The user runs migrations against production; don't run `migrate:prod` yourself unless asked.
- drizzle-kit runs under Node, not a bundler: the config resolves `#src/env` through package `imports`, and `.env` is loaded by `dotenv-cli` (`with-env` script).

## Client

- A `pg` `Pool` with a 5s connect timeout and an `error` listener (a dropped idle client must not crash the process).
- No `globalThis` pool cache: Next dev rarely re-evaluates `client.ts`, and old pools close their idle connections after 10s.
- `DATABASE_URL` lives in both `apps/server/.env` and `packages/db/.env` locally; keep them in sync.
