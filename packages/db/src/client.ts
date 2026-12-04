import { Pool } from "pg"
import { drizzle } from "drizzle-orm/node-postgres"

import { logger } from "@sneeva/logger/logger"

import { env } from "#src/env"
import * as schema from "#src/schema"

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 5_000,
})

pool.on("error", (error) => {
  logger.error({ err: error }, "Idle database client error")
})

const db = drizzle({ client: pool, schema, casing: "snake_case" })

type Database = typeof db

export { type Database, db }
