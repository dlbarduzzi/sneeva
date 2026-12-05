import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@sneeva/auth/auth"
import { withRequestId } from "@/lib/request-id"

const handlers = toNextJsHandler(auth)

export const GET = withRequestId(handlers.GET)
export const POST = withRequestId(handlers.POST)
