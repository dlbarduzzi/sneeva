import type { Database } from "@sneeva/db/client"

import { db } from "@sneeva/db/client"

type CreateContextOptions = {
  headers: Headers
}

type Context = {
  db: Database
  headers: Headers
}

async function createTRPCContext(opts: CreateContextOptions): Promise<Context> {
  return {
    db,
    headers: opts.headers,
  }
}

export { type Context, createTRPCContext }
