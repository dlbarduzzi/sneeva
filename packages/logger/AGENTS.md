# @sneeva/logger

pino logger for server-side code (server, api, auth, db). Blocked in mobile by ESLint.

## Public surface

- `@sneeva/logger/logger`: `logger`
- `@sneeva/logger/request-context`: `runWithRequestContext`, `getRequestContext` (AsyncLocalStorage)
- `@sneeva/logger/env`: `NODE_ENV`, `LOG_LEVEL` (`error`, `warn`, `info`, `debug`, `silent`; default `debug` in development, `info` otherwise)

## Rules

- Call order is `logger.level(object, message)`. Pass errors as `err` (`{ err: error }`) so pino's serializer adds type, message and stack.
- Output: pretty lines in development; JSON lines with ISO `time` and level names otherwise.
- `pino-pretty` runs as an in-process stream, not a `transport`: worker-thread transports break under bundlers.
- Every line logged inside `withRequestId` (`apps/server/src/lib/request-id.ts`) gets `requestId` through the pino `mixin`. Don't pass request IDs or loggers around by hand.
- Don't log personal data or secrets. Request input is logged only in development, and rate-limit warnings omit the IP.
- `pino` and `pino-pretty` must also stay in `apps/server`'s dependencies: Next keeps `serverExternalPackages` external only when they resolve from the app directory.
