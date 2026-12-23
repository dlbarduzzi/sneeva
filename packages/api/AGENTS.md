# @sneeva/api

tRPC routers, context and procedures. Mounted by `apps/server` at `/api/trpc`; mobile imports its types only.

## Public surface

- `@sneeva/api/router`: `appRouter`, `createCaller`, `type AppRouter`, `RouterInputs`, `RouterOutputs`
- `@sneeva/api/context`: `createTRPCContext`, `type Context` (`db`, `headers`, `session`, `appVersion` from `x-app-version`)
- `@sneeva/api/env`: `NODE_ENV`

`src/trpc.ts`, `src/rate-limit.ts`, `src/assessment-view.ts` and `src/routers/*` are private.

## Procedures

Pick the base procedure from `#src/trpc`:

| Procedure            | Auth     | Rate limit (production) | Use for                                          |
| -------------------- | -------- | ----------------------- | ------------------------------------------------ |
| `publicProcedure`    | none     | 120/60s per IP          | Default for unauthenticated procedures           |
| `protectedProcedure` | required | none yet                | Anything that needs the user; `ctx.session` is non-null |
| `unlimitedProcedure` | none     | none                    | Only procedures that must work without the database (`health.ping`) |

- The rate limiter writes to Postgres (`rate_limit` table, shared with better-auth). Keep tRPC windows at 60s or less: better-auth prunes rows older than its longest window (60s).
- `protectedProcedure` is not rate limited yet (per-user limits are planned).

## Adding a procedure

1. Put input schemas in `@sneeva/validators` when mobile needs them too (forms); otherwise define them next to the router.
2. Add the router in `src/routers/<name>.ts` and register it in `src/router.ts`.
3. Mobile picks up the types through `AppRouter`; run `pnpm check` at the root so mobile's typecheck catches breaking output changes.

## Rules

- **Compatibility with shipped app builds:** add inputs as optional, never remove or rename outputs that a released build uses; add a new procedure instead of changing one in place.
- **Errors:** throw `TRPCError` with a specific code for expected failures. Anything else becomes `INTERNAL_SERVER_ERROR`: its message is replaced with "Internal server error" in production, and the server logs the cause. Zod input errors reach the client as `data.zodError` (flattened).
- **superjson** is the transformer, so `Date` and friends survive the wire. The mobile client must keep the same transformer.
- Use `ctx.db` (from context), not a direct import of `@sneeva/db/client`, inside procedures.

## Assessment router

- The server owns the flow: every procedure loads the saved answers and runs `@sneeva/assessment/engine` on the content version pinned to the row (`contentId`, `contentVersion`). The app only renders the returned `step`.
- Content resolution: `resolveContent` with `ctx.appVersion`; drafts are served unless `NODE_ENV` is `production` (A2). No header or no content → `PRECONDITION_FAILED` on `start`, `available: false` in `regions`.
- Every query is scoped to `ctx.session.user.id`; someone else's ID → `NOT_FOUND`.
- `answer` runs in one transaction with the row locked (`for update`): it accepts the current question or any question already on the active path, prunes answers off the path, and sets `status` + `finishedAt` + `redFlagId`/`moduleIds` in the same update (the DB checks require it). It returns the *next question on the path* with its saved answer (so going back and re-answering doesn't skip ahead). Repeating the answer that finished an assessment returns the same result; any other change to a finished assessment → `CONFLICT`.
- `back({ id, questionId })` takes the question on screen and returns the one before it on the active path.
- `result` (completed) returns `modules` (`body` is null for content without instructions; `body.videos` URLs are relative to the server's origin), `messages` and `safetyNet` (null when absent). `list` items carry the red flag `urgency`.
- Logs: `assessmentId`, `event` (`started`, `red_flagged`, `completed`), `contentId`, `contentVersion`. Never answer values or red flag IDs. The server's tRPC error handler never logs input for `assessment.*` paths, even in development.
