import pino from "pino"
import pretty from "pino-pretty"

import { env } from "#src/env"
import { getRequestContext } from "#src/request-context"

const isDev = env.NODE_ENV === "development"
const level = env.LOG_LEVEL ?? (isDev ? "debug" : "info")

// Adds `requestId` to every line logged while a request is being handled.
function mixin(): object {
  return getRequestContext() ?? {}
}

// One JSON object per line with ISO time and level names, for log collectors.
const jsonOptions: pino.LoggerOptions = {
  level,
  mixin,
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: label => ({ level: label }),
  },
}

// Readable, colored lines. pino-pretty runs as an in-process stream,
// not a `transport` (worker thread), which breaks under bundlers.
const prettyOptions: pretty.PrettyOptions = {
  colorize: true,
  translateTime: "HH:MM:ss",
  ignore: "pid,hostname",
}

const logger = isDev
  ? pino({ level, mixin }, pretty(prettyOptions))
  : pino(jsonOptions)

export { logger }
