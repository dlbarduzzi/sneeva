import * as z from "zod"

import { createEnv } from "@t3-oss/env-core"

const env = createEnv({
  clientPrefix: "EXPO_PUBLIC_",
  client: {
    EXPO_PUBLIC_API_URL: z.url(),
  },
  runtimeEnvStrict: {
    // This should be the only file loading env variables.
    // eslint-disable-next-line node/no-process-env
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
  },
  isServer: false,
  emptyStringAsUndefined: true,
})

export { env }
