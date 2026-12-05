import type { Database } from "@sneeva/db/client"

import { sql } from "drizzle-orm"

import { rateLimit } from "@sneeva/db/schema"

type RateLimitRule = {
  // Window length in seconds. Keep it at or below 60: better-auth prunes rows of the
  // shared `rate_limit` table whose `lastRequest` is older than its longest window (60s).
  window: number
  max: number
}

type RateLimitResult =
  | { allowed: true }
  | { allowed: false, retryAfter: number }

// Fixed window in one atomic upsert, so concurrent requests on different instances
// can't all slip through. `lastRequest` holds the current window's start (epoch ms):
// when it's older than the window, the counter restarts at 1.
async function consumeRateLimit(
  db: Database,
  key: string,
  rule: RateLimitRule,
): Promise<RateLimitResult> {
  const now = Date.now()
  const windowMs = rule.window * 1000
  const expiredBefore = now - windowMs

  const isExpired = sql`${rateLimit.lastRequest} <= ${expiredBefore}`

  const [row] = await db
    .insert(rateLimit)
    .values({ key, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${isExpired} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${isExpired} then ${now} else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({
      count: rateLimit.count,
      lastRequest: rateLimit.lastRequest,
    })

  if (!row || row.count <= rule.max) {
    return { allowed: true }
  }

  return {
    allowed: false,
    retryAfter: Math.max(1, Math.ceil((row.lastRequest + windowMs - now) / 1000)),
  }
}

// On Vercel, `x-forwarded-for` holds only the client address (Vercel overwrites any
// client-sent value). Elsewhere it can be a comma-separated chain: take the first entry.
function getClientIp(headers: Headers): string | null {
  const forwardedFor = headers.get("x-forwarded-for")
  const ip = forwardedFor?.split(",")[0]?.trim()
  return ip !== undefined && ip !== "" ? ip : null
}

export {
  consumeRateLimit,
  getClientIp,
  type RateLimitResult,
  type RateLimitRule,
}
