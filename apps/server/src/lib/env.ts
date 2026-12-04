import * as z from "zod"

import { createEnv } from "@t3-oss/env-nextjs"

import { env as dbEnv } from "@sneeva/db/env"
import { env as apiEnv } from "@sneeva/api/env"

const env = createEnv({
  extends: [apiEnv, dbEnv],
  server: {
    LOG_LEVEL: z.enum(["error", "warn", "info", "debug", "silent"]).optional(),
  },
  client: {},
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
})

export { env }
