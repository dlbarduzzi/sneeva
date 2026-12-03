import { publicProcedure, router } from "#src/trpc"

const healthRouter = router({
  ping: publicProcedure.query(() => {
    return {
      status: "ok" as const,
      timestamp: new Date(),
    }
  }),
})

export { healthRouter }
