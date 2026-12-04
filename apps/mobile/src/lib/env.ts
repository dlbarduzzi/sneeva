import * as z from "zod"

const schema = z.object({
  EXPO_PUBLIC_API_URL: z.url(),
})

const parsed = schema.safeParse({
  // This should be the only file loading env variables.
  // eslint-disable-next-line node/no-process-env
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
})

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`)
}

const env = parsed.data

export { env }
