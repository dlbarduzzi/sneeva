import type { NextConfig } from "next"

import { createJiti } from "jiti"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

async function config(): Promise<NextConfig> {
  // Validate env when the config loads (`next dev`, `next build`, `next start`), so
  // a bad config fails before the server starts. jiti is needed because Next loads this
  // file without its bundler, which can't resolve the extensionless and `#src` imports
  // inside workspace packages.
  const jiti = createJiti(import.meta.url)
  await jiti.import("./src/lib/env")

  return nextConfig
}

export default config
