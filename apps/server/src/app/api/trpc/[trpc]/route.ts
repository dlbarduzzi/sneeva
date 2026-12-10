import * as z from "zod"

import { fetchRequestHandler } from "@trpc/server/adapters/fetch"

import { logger } from "@sneeva/logger/logger"
import { appRouter } from "@sneeva/api/router"
import { createTRPCContext } from "@sneeva/api/context"

import { env } from "@/lib/env"
import { withRequestId } from "@/lib/request-id"

async function handler(req: Request): Promise<Response> {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: async () => createTRPCContext({ headers: req.headers }),
    onError({ error, path, type, input }) {
      const meta = {
        path,
        type,
        code: error.code,
        // Request input can contain personal data: only log it in development.
        // Assessment answers are never logged.
        ...(env.NODE_ENV === "development" && !path?.startsWith("assessment.") ? { input } : {}),
      }

      if (error.code === "INTERNAL_SERVER_ERROR") {
        // `cause` is the original thrown error; the TRPCError wrapper only repeats
        // its message. pino serializes `err` (type, message, stack, cause) with its
        // standard error serializer.
        logger.error({ ...meta, err: error.cause ?? error }, "tRPC request failed")
        return
      }

      if (error.code === "TOO_MANY_REQUESTS") {
        logger.warn(meta, "tRPC request rate limited")
        return
      }

      // Client errors (bad input, unauthorized, not found) are expected:
      // keep them out of production logs.
      const reason = error.cause instanceof z.ZodError
        ? z.flattenError(error.cause)
        : error.message

      logger.debug({ ...meta, reason }, "tRPC request rejected")
    },
  })
}

const handle = withRequestId(handler)

export { handle as GET, handle as POST }
