import pino from "pino"
import pretty from "pino-pretty"

import { env } from "@/lib/env"

const isDev = env.NODE_ENV === "development"
const level = env.LOG_LEVEL ?? (isDev ? "debug" : "info")

// One JSON object per line with ISO time and level names, for log collectors.
const jsonOptions: pino.LoggerOptions = {
  level,
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: label => ({ level: label }),
  },
}

// Readable, colored lines. pino-pretty runs as an in-process stream, not a `transport`
// (worker thread), which breaks under bundlers.
const prettyOptions: pretty.PrettyOptions = {
  colorize: true,
  translateTime: "HH:MM:ss",
  ignore: "pid,hostname",
}

const logger = isDev ? pino({ level }, pretty(prettyOptions)) : pino(jsonOptions)

export { logger }
