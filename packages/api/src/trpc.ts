import type { Context } from "#src/context"

import * as z from "zod"
import superjson from "superjson"

import { initTRPC, TRPCError } from "@trpc/server"

import { env } from "#src/env"
import { consumeRateLimit, getClientIp } from "#src/rate-limit"

const isProduction = env.NODE_ENV === "production"

const t = initTRPC.context<Context>().create({
  isDev: !isProduction,
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      // Unexpected errors can carry internal details (SQL, stack messages).
      // Never send them in production.
      message: isProduction && error.code === "INTERNAL_SERVER_ERROR"
        ? "Internal server error"
        : shape.message,
      data: {
        ...shape.data,
        zodError:
          error.code === "BAD_REQUEST" && error.cause instanceof z.ZodError
            ? z.flattenError(error.cause)
            : null,
      },
    }
  },
})

const router = t.router
const createCallerFactory = t.createCallerFactory

// Per client IP, across all rate-limited procedures. A batched request counts once per
// procedure in the batch. Generous on purpose: users behind one carrier NAT share an IP.
const PUBLIC_RATE_LIMIT = { window: 60, max: 120 }

// Production only, like better-auth's limiter. Counters live in
// Postgres (`rate_limit`), so every serverless instance shares them.
const rateLimited = t.middleware(async ({ ctx, next }) => {
  if (!isProduction) {
    return next()
  }

  const ip = getClientIp(ctx.headers) ?? "unknown"
  const result = await consumeRateLimit(ctx.db, `trpc:${ip}`, PUBLIC_RATE_LIMIT)

  if (!result.allowed) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: `Too many requests. Try again in ${result.retryAfter}s.`,
    })
  }

  return next()
})

const publicProcedure = t.procedure.use(rateLimited)

// Skips the rate limiter, which writes to the database. Only for
// procedures that must work without the database (`health.ping`).
const unlimitedProcedure = t.procedure

const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.session) {
    throw new TRPCError({ code: "UNAUTHORIZED" })
  }
  return next({ ctx: { session: ctx.session } })
})

export {
  createCallerFactory,
  protectedProcedure,
  publicProcedure,
  router,
  unlimitedProcedure,
}
