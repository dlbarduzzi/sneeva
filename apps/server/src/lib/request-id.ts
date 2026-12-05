import { runWithRequestContext } from "@sneeva/logger/request-context"

type Handler = (req: Request) => Promise<Response>

// Gives each request a fresh ID: every log line written while handling it includes
// `requestId`, and the response returns it in `x-request-id` so a client error can
// be matched to its logs. A client-sent `x-request-id` is ignored (it can't be trusted).
function withRequestId(handler: Handler): Handler {
  return async (req) => {
    const requestId = crypto.randomUUID()
    const res = await runWithRequestContext({ requestId }, async () => handler(req))

    // A Response's headers can be immutable, so copy it before adding the header.
    const response = new Response(res.body, res)
    response.headers.set("x-request-id", requestId)

    return response
  }
}

export { withRequestId }
