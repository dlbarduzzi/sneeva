import * as z from "zod"
import { createEnv } from "@t3-oss/env-core"

const env = createEnv({
  server: {
    DATABASE_URL: z.url({ protocol: /^postgres(?:ql)?$/ }),
  },
  // This should be the only file loading env variables.
  // eslint-disable-next-line node/no-process-env
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
})

export { env }
