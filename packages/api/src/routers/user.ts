import { protectedProcedure, router } from "#src/trpc"

const userRouter = router({
  me: protectedProcedure.query(({ ctx }) => {
    const { id, name, email, image } = ctx.session.user
    return { id, name, email, image: image ?? null }
  }),
})

export { userRouter }
