import type { Session } from "@sneeva/auth/auth"
import type { Database } from "@sneeva/db/client"

import { db } from "@sneeva/db/client"
import { auth } from "@sneeva/auth/auth"

type CreateContextOptions = {
  headers: Headers
}

type Context = {
  db: Database
  headers: Headers
  session: Session | null
  appVersion: string | null
}

async function createTRPCContext(opts: CreateContextOptions): Promise<Context> {
  // - see apps/mobile/src/lib/trpc.tsx
  // Mobile sends the session cookie in the Cookie header.
  const session = await auth.api.getSession({ headers: opts.headers })

  return {
    db,
    headers: opts.headers,
    session,
    appVersion: opts.headers.get("x-app-version"),
  }
}

export { type Context, createTRPCContext }
