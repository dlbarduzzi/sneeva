import { createEnv } from "@t3-oss/env-nextjs"

import { env as apiEnv } from "@sneeva/api/env"

const env = createEnv({
  extends: [apiEnv],
  server: {},
  client: {},
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
})

export { env }
