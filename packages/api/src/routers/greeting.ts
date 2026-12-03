import { helloSchema } from "@sneeva/validators/greeting"

import { publicProcedure, router } from "#src/trpc"

const greetingRouter = router({
  hello: publicProcedure
    .input(helloSchema)
    .query(({ input }) => {
      return {
        message: `Hello, ${input.name}!`,
      }
    }),
})

export { greetingRouter }
