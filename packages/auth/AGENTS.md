# @sneeva/auth

better-auth server config. Mounted by `apps/server` at `/api/auth/*`; used by `@sneeva/api` to resolve the session.

## Public surface

- `@sneeva/auth/auth`: `auth`, `type Session`
- `@sneeva/auth/env`: `BETTER_AUTH_SECRET` (min 32 chars), `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

## How sign-in works

- Google only for now (Apple planned), through better-auth's **browser OAuth flow**: the app opens an in-app browser, Google calls back to `/api/auth/callback/google`, and better-auth redirects to `sneeva://`.
- The `expo()` plugin plus `trustedOrigins: ["sneeva://"]` (the app scheme from `apps/mobile/app.json`). No `exp://`: the app runs in a development build, not Expo Go.
- Mobile stores the session cookie in SecureStore and sends it as a `Cookie` header on tRPC requests (`apps/mobile/src/lib/trpc.tsx`). `createTRPCContext` reads it with `auth.api.getSession({ headers })`.
- better-auth has a single `name` field (no first/last name). IDs are UUIDs (`advanced.database.generateId: "uuid"`).

## Account deletion

- `user.deleteUser.enabled`. The app calls `authClient.deleteUser()` (`POST /api/auth/delete-user`); better-auth deletes sessions, accounts and the user, and `on delete cascade` on `user.id` removes everything else (assessments, answers).
- With Google sign-in there's no password, so better-auth requires a **fresh session**: created within `session.freshAge` (default 1 day). Older sessions get `SESSION_EXPIRED`; the app then asks the user to sign in again and retries. Don't set `freshAge: 0` to skip this: it turns off the check for every sensitive endpoint.

## Gotchas

- **`EXPO_PUBLIC_API_URL` (mobile) and `BETTER_AUTH_URL` (server) must be the same origin.** The signed state cookie is set on one and checked on the other; a mismatch fails with `state_mismatch`. On the iOS simulator use `http://localhost:3000` for both.
- Google only accepts `localhost` or public https redirect URIs: no LAN IP or `.local` host. Test on a physical device against the deployed server. Each origin needs its callback URI registered in the Google Cloud OAuth client.
- Rate limiting uses `storage: "database"` (the shared `rate_limit` table) and is on in production only. If that table is missing, every auth request in production fails.
- Logging goes through `@sneeva/logger`; better-auth's own level is `debug` and pino filters by `LOG_LEVEL`.
- Adapter package is `@better-auth/drizzle-adapter`. The schema in `packages/db/src/schemas/auth.ts` is hand-maintained: there's no generate script and no better-auth CLI dependency.
