import * as z from "zod"

const helloSchema = z.object({
  name: z.string().trim().min(1).max(50),
})

type HelloSchema = z.infer<typeof helloSchema>

export { helloSchema, type HelloSchema }
