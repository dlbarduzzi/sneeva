# @sneeva/api

tRPC routers, context and procedures. Mounted by `apps/server` at `/api/trpc`; mobile imports its types only.

## Public surface

- `@sneeva/api/router`: `appRouter`, `createCaller`, `type AppRouter`, `RouterInputs`, `RouterOutputs`
- `@sneeva/api/context`: `createTRPCContext`, `type Context` (`db`, `headers`, `session`)
- `@sneeva/api/env`: `NODE_ENV`

`src/trpc.ts`, `src/rate-limit.ts` and `src/routers/*` are private.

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
