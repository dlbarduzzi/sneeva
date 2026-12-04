import { createEnv } from "@t3-oss/env-nextjs"

import { env as dbEnv } from "@sneeva/db/env"
import { env as apiEnv } from "@sneeva/api/env"
import { env as authEnv } from "@sneeva/auth/env"
import { env as loggerEnv } from "@sneeva/logger/env"

const env = createEnv({
  extends: [apiEnv, authEnv, dbEnv, loggerEnv],
  server: {},
  client: {},
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
})

export { env }
