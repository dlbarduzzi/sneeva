import { expo } from "@better-auth/expo"
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "@better-auth/drizzle-adapter"

import { db } from "@sneeva/db/client"
import { logger } from "@sneeva/logger/logger"

import { env } from "#src/env"

// The mobile app's scheme (apps/mobile/app.json `expo.scheme`). The Expo plugin
// sends it as the request origin, and OAuth redirects back to it after sign-in.
const APP_SCHEME = "sneeva://"

const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg" }),
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
  trustedOrigins: [APP_SCHEME],
  user: {
    // Assessments and answers are removed by `on delete cascade` on user.id.
    // No password with Google sign-in, so better-auth requires a fresh session
    // (signed in within `session.freshAge`, 1 day) instead.
    deleteUser: {
      enabled: true,
    },
  },
  rateLimit: {
    storage: "database",
  },
  plugins: [expo()],
  advanced: {
    database: {
      generateId: "uuid",
    },
  },
  logger: {
    // Send everything to pino, which filters by LOG_LEVEL.
    level: "debug",
    log(level, message, ...args: unknown[]) {
      const err = args.find(arg => arg instanceof Error)
      const rest = args.filter(arg => arg !== err)
      logger[level]({
        ...(err ? { err } : {}),
        ...(rest.length > 0 ? { args: rest } : {}),
      }, message)
    },
  },
})

type Session = typeof auth.$Infer.Session

export { auth, type Session }
