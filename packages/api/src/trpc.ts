import type { Context } from "#src/context"

import * as z from "zod"

import superjson from "superjson"

import { initTRPC } from "@trpc/server"

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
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
const publicProcedure = t.procedure
const createCallerFactory = t.createCallerFactory

export { createCallerFactory, publicProcedure, router }
