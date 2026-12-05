# Deployment

How Sneeva runs in production. Read this before changing env variables, the database schema, hosting settings or mobile build profiles.

| Piece    | Where                                  |
| -------- | -------------------------------------- |
| Server   | Vercel, Root Directory `apps/server`   |
| Database | Neon Postgres (major version matches local `postgres:18-alpine`) |
| Auth     | Google OAuth client in Google Cloud    |
| Mobile   | EAS Build (development, preview, production profiles) |

Never write production URLs, project IDs or secret values into the repo. Refer to the production origin as `<prod-domain>`.

## Server (Vercel)

- Install runs from the repo root (one lockfile). Node and pnpm versions come from `devEngines` in the root `package.json`.
- Only production builds deploy. Preview deployments are turned off (Ignored Build Step); PR checks are CI's job.
- Use the stable production domain, never a preview URL: preview URLs change per deploy and sit behind Vercel Authentication.
- Production env variables (Production scope):

  | Variable               | Notes                                                     |
  | ---------------------- | --------------------------------------------------------- |
  | `DATABASE_URL`         | Neon **pooled** URL (`-pooler` host)                      |
  | `BETTER_AUTH_URL`      | The exact production origin (`https://<prod-domain>`)     |
  | `BETTER_AUTH_SECRET`   | Production-only; never reuse the local one                |
  | `GOOGLE_CLIENT_ID`     |                                                           |
  | `GOOGLE_CLIENT_SECRET` |                                                           |
  | `LOG_LEVEL`            | Optional; defaults to `info`                              |

  A missing or invalid variable fails `next build`, because `next.config.ts` validates the env. A new variable in any package env must be added here before deploying.
- Logs: pino JSON lines in Vercel's logs. Filter by `requestId` (also returned in the `x-request-id` response header) to follow one request.
- Smoke test after a deploy: `health.ping` and `health.database` return 200 over https.

## Database (Neon)

- The server uses the pooled URL; migrations use the **direct** (non-pooled) URL.
- Production migrations: put the direct URL in `packages/db/.env.production` (git-ignored), then run

  ```bash
  pnpm --filter @sneeva/db migrate:prod
  ```

- Order: **migrate first, then deploy** code that needs the new schema. Example: better-auth's database rate limiter fails every auth request if `rate_limit` is missing.
- Migrations are additive while old code is still live: add columns as nullable or with defaults, and drop or rename only after the code that used them is gone.

## Google OAuth

- The OAuth client lists one authorized redirect URI per origin: `http://localhost:3000/api/auth/callback/google` for local work and `https://<prod-domain>/api/auth/callback/google`.
- Google rejects LAN IPs and `.local` hosts, so physical devices test against the deployed server.
- While the consent screen is in **Testing**, only listed test users can sign in. Publish it before real users.

## Mobile (EAS)

Run EAS from `apps/mobile` as `pnpm dlx eas-cli@latest <command>`. `ios/` and `android/` are generated (git-ignored); EAS runs prebuild from `app.json`.

- **Development build on a device:** register the device (`device:create`), then `build --profile development --platform ios`. Install the build, turn on Developer Mode, and allow Local Network (JS still loads from Metro over Wi-Fi). Point the app at production with `EXPO_PUBLIC_API_URL=https://<prod-domain>` in `apps/mobile/.env`, then start Metro with `--clear`.
- **Standalone builds (preview, production):** local `.env` files never reach EAS. Set `EXPO_PUBLIC_API_URL` as an EAS environment variable for the matching environment.
- Store releases: see the `eas-app-stores` skill.

## Checklist before real users

- Consent screen published.
- Error reporting (none yet).
- Per-user rate limits on `protectedProcedure`.
- Minimum app version check on `x-app-version`.
- Separate dev, preview and prod environments (only production exists today).
