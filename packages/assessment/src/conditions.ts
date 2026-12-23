import type { ConditionSchema } from "#src/content-schema"

/** The single choice or yes/no answer is exactly this value. */
function is(question: string, value: string | boolean): ConditionSchema {
  return { question, op: "eq", value }
}

/** The single choice answer is one of these options. */
function isOneOf(question: string, ...value: string[]): ConditionSchema {
  return { question, op: "in", value }
}

/** The multi choice answer includes at least one of these options. */
function has(question: string, ...options: string[]): ConditionSchema {
  return { any: options.map(value => ({ question, op: "includes", value })) }
}

function atLeast(question: string, value: number): ConditionSchema {
  return { question, op: "gte", value }
}

function all(...conditions: ConditionSchema[]): ConditionSchema {
  return { all: conditions }
}

function any(...conditions: ConditionSchema[]): ConditionSchema {
  return { any: conditions }
}

function not(condition: ConditionSchema): ConditionSchema {
  return { not: condition }
}

export { all, any, atLeast, has, is, isOneOf, not }
