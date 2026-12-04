import * as z from "zod"
import { createEnv } from "@t3-oss/env-core"

const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    LOG_LEVEL: z.enum(["error", "warn", "info", "debug", "silent"]).optional(),
  },
  // This should be the only file loading env variables.
  // eslint-disable-next-line node/no-process-env
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
})

export { env }
