import { sql } from "drizzle-orm"

import {
  bigint,
  index,
  integer,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core"

// Rate-limit counters, shared by every server instance. Used by better-auth
// (`rateLimit.storage: "database"`, model `rateLimit`; fields `key`, `count`, `lastRequest`)
// and by the tRPC limiter in @sneeva/api, which namespaces its keys with `trpc:`.
// better-auth deletes rows whose `lastRequest` is older than its longest window (60s).
const rateLimit = pgTable("rate_limit", {
  id: uuid("id")
    .default(sql`pg_catalog.gen_random_uuid()`)
    .primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  // Epoch milliseconds (better-auth stores `Date.now()`).
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
}, (table) => [index("rate_limit_lastRequest_idx").on(table.lastRequest)])

export { rateLimit }
