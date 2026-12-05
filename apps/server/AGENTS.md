<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# @sneeva/server

A thin Next.js host. Business logic belongs in `packages/*`, not here.

- `src/app/api/trpc/[trpc]/route.ts`: tRPC fetch adapter (`@sneeva/api`). `onError` logs `INTERNAL_SERVER_ERROR` at `error` (with `err: cause`), `TOO_MANY_REQUESTS` at `warn`, everything else at `debug`. Request input is logged only in development.
- `src/app/api/auth/[...all]/route.ts`: better-auth (`toNextJsHandler`).
- Wrap every new route handler in `withRequestId` (`src/lib/request-id.ts`): it creates a UUID per request (a client-sent `x-request-id` is ignored), returns it in `x-request-id`, and adds `requestId` to every log line.
- `src/lib/env.ts` composes the package envs (`extends: [...]`) and has no variables of its own. `next.config.ts` loads it through `jiti`, so a missing variable fails `next dev`, `next build` and `next start`. The config's default export is an async function because Next compiles it to CommonJS, where top-level `await` fails.
- Logger: `@sneeva/logger/logger`. Keep `pino` and `pino-pretty` in this app's dependencies (see `packages/logger/AGENTS.md`).
