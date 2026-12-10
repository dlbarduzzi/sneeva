import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server"

import { userRouter } from "#src/routers/user"
import { assessmentRouter } from "#src/routers/assessment"
import { healthRouter } from "#src/routers/health"
import { greetingRouter } from "#src/routers/greeting"

import { createCallerFactory, router } from "#src/trpc"

const appRouter = router({
  user: userRouter,
  assessment: assessmentRouter,
  health: healthRouter,
  greeting: greetingRouter,
})

const createCaller = createCallerFactory(appRouter)

type AppRouter = typeof appRouter

type RouterInputs = inferRouterInputs<AppRouter>
type RouterOutputs = inferRouterOutputs<AppRouter>

export {
  appRouter,
  type AppRouter,
  createCaller,
  type RouterInputs,
  type RouterOutputs,
}
