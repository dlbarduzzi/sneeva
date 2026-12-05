import { AsyncLocalStorage } from "node:async_hooks"

type RequestContext = {
  requestId: string
}

// Holds the current request's context across `await`s, so every log line
// written while handling a request (route handlers, better-auth, db) carries
// its request ID without passing a logger around.
const storage = new AsyncLocalStorage<RequestContext>()

function runWithRequestContext<T>(context: RequestContext, fn: () => T): T {
  return storage.run(context, fn)
}

function getRequestContext(): RequestContext | undefined {
  return storage.getStore()
}

export {
  getRequestContext,
  type RequestContext,
  runWithRequestContext,
}
