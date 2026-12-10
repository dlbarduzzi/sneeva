# Sneeva

## Rules

- Use **pnpm only**. Never use npm, yarn, bun, or `npx`; use `pnpm exec` / `pnpm dlx` instead.
- Run `pnpm install` from the repo root. There is one lockfile (`pnpm-lock.yaml`) and one `pnpm-workspace.yaml`, both at the root. Never create them inside an app.
- Target a single package with `pnpm --filter <name> <command>` (e.g. `pnpm --filter @sneeva/mobile add zod`).
- App- and package-specific instructions live in that folder's `AGENTS.md`; read it before working there.
- Run `pnpm check` (typecheck + lint) before declaring a task done. It needs the server env (see `apps/server/.env.example`) because it loads `apps/server/next.config.ts`.

## Layout

```
apps/
  server/       @sneeva/server       Thin Next.js host: tRPC and better-auth route handlers
  mobile/       @sneeva/mobile       Expo app: tRPC client, better-auth Expo client
packages/
  api/          @sneeva/api          tRPC routers, context, procedures
  assessment/   @sneeva/assessment   Assessment content schema, content files, rules engine
  validators/   @sneeva/validators   Zod schemas shared by mobile and api
  db/           @sneeva/db           Drizzle schema, client, migrations
  auth/         @sneeva/auth         better-auth server config
  logger/       @sneeva/logger       pino logger, request context
tooling/
  eslint/       @sneeva/eslint-config  Shared ESLint config (`/base`)
  typescript/   @sneeva/tsconfig       Shared tsconfig for packages (`/base.json`)
```

`packages/` holds runtime code only; config packages go in `tooling/`. Apps keep their own framework tsconfigs.

## Dependency rules

| Package      | May import                                         | Must never import                              |
| ------------ | -------------------------------------------------- | ---------------------------------------------- |
| `mobile`     | `validators`; `api` **types only**                 | `assessment`, `db`, `auth`, `logger`, `server` |
| `server`     | `api`, `auth`, `db`, `logger`, `validators`        | `mobile`                                       |
| `api`        | `validators`, `assessment`, `db`, `auth`, `logger` | any app                                        |
| `auth`       | `db`, `logger`                                     | `api`, any app                                 |
| `db`         | `logger`                                           | everything else                                |
| `logger`     | nothing internal                                   | everything else                                |
| `validators` | `zod` only                                         | everything else                                |
| `assessment` | `zod` only                                         | everything else                                |

Mobile's ESLint (`ts/no-restricted-imports`) enforces its row. A runtime import from `@sneeva/api` would pull server code into the app bundle; that's what `validators` is for.

## Package conventions

- **Source-only packages.** `exports` points at `.ts` source; there's no build step. Next compiles workspace packages itself (no `transpilePackages`); Metro handles TS natively.
- **Explicit `exports`, no barrels.** `package.json` `exports` is the public surface: one entry per public file (`"./greeting": "./src/greeting.ts"`), no `index.ts`, no `./*` globs. A file stays private until it's listed. Exception: `packages/db/src/schema.ts` re-exports `src/schemas/*` because Drizzle needs one schema module.
- **Internal imports use `#src/*`** (package.json `"imports": { "#src/*": "./src/*.ts" }`), never tsconfig `paths` and never `../`. `./` is fine for the same folder or below. Why: a consumer's TS program resolves package files with the consumer's `paths` (mobile maps `@/*` to its own `src/`), which makes `AppRouter` resolve to `any`.
- **Extensionless imports** (bundler resolution). Anything run by plain Node (drizzle-kit config, scripts) needs a TS-aware runner such as `tsx` or `jiti`.
- **One `export { … }` statement per file, at the bottom.**
- **Zod naming:** `fooSchema` for the schema, `FooSchema` for its inferred type.
- **ESLint `type: "lib"`** requires explicit return types on functions (e.g. `Promise<Context>`).
- **`imports` before `exports`** in package.json (`jsonc/sort-keys`).
- Server-only packages add `"types": ["node"]` and `@types/node`; `validators` stays platform-neutral.
- New package: copy an existing one (`packages/logger` is the smallest) for `package.json`, `tsconfig.json`, `eslint.config.mjs`. Add a `test` script and `vitest` only if it has logic worth testing.

## Dependencies

- Versions shared across packages live in the `catalog:` in `pnpm-workspace.yaml`; use `"catalog:"` in package.json. Add an entry only when a package first uses it (lint rejects unused entries).
- Pin every `@trpc/*` package to the same exact version, and every better-auth package to the same exact version.
- Respect pnpm's `minimumReleaseAge`. Never keep a `minimumReleaseAgeExclude` entry: pin a version older than the cutoff instead. pnpm adds the exclusion silently when you pin a too-new exact version, so check `pnpm-workspace.yaml` after installs.
- Packages with install scripts must be listed in `allowBuilds` (default `false`).

## Environment variables

- Each package that reads env owns `src/env.ts` (`@t3-oss/env-core`), exported as `@sneeva/<pkg>/env`. It's the only file allowed to read `process.env` (lint-banned elsewhere; each `env.ts` disables `node/no-process-env` on its own line with a comment).
- `apps/server/src/lib/env.ts` composes package envs with `extends: [...]`; a new package env must be added there.
- `apps/mobile/src/lib/env.ts` uses plain Zod, not t3-env (t3-env's Proxy crashed the app on hot reload).
- Secrets stay server-side: nothing secret goes in `EXPO_PUBLIC_*`.
- `.env*` files are git-ignored; document every variable in the matching `.env.example`.

## Tests

Vitest is set up (`pnpm test`, `--passWithNoTests`). Write tests to verify a change, then delete them, unless the user asks to keep them. Exception: `packages/assessment` keeps its tests permanently (rules engine and red flags; a regression there is a safety issue).

## CI and deployment

- `.github/workflows/ci.yml` (job `Check`, required on `main`): `pnpm check`, `pnpm test`, and a migration drift check (`drizzle-kit generate` must leave `packages/db/migrations` unchanged).
- `main` is protected: changes land through PRs, squash merge only.
- Production deploy, database migrations and mobile builds: `docs/deployment.md`.

## Git

- Run read-only git commands (`status`, `diff`, `log`, `show`) freely.
- Never run git commands that modify the working tree, index, history, or remote (`add`, `commit`, `push`, `reset`, `stash`, …) unless the user explicitly asks.
- Always leave code changes available for the user to review before performing any Git write operations.
