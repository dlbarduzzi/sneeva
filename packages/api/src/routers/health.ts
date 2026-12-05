import { sql } from "drizzle-orm"

import { publicProcedure, router, unlimitedProcedure } from "#src/trpc"

const healthRouter = router({
  // Server liveness only: never touches the database (so no rate limit, which would).
  ping: unlimitedProcedure.query(() => {
    return {
      status: "ok" as const,
      timestamp: new Date(),
    }
  }),
  // Throws (500, logged by the server) when the database can't be reached.
  database: publicProcedure.query(async ({ ctx }) => {
    await ctx.db.execute(sql`select 1`)
    return {
      status: "ok" as const,
    }
  }),
})

export { healthRouter }
