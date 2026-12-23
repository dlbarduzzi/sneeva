import type {
  Answers,
  AnswerValue,
  ConditionSchema,
  ContentSetSchema,
  MessageSchema,
  QuestionSchema,
  RedFlagSchema,
  UrgencySchema,
} from "#src/content-schema"

type NextStep =
  | { kind: "question", question: QuestionSchema }
  | { kind: "red_flag", redFlag: RedFlagSchema }
  | { kind: "complete" }

type Progress = {
  answered: number
  estimatedTotal: number
}

type ValidationResult =
  | { ok: true, value: AnswerValue }
  | { ok: false, error: string }

type Walk = {
  path: QuestionSchema[]
  active: Record<string, AnswerValue>
  current: QuestionSchema | undefined
}

const urgencyOrder: Record<UrgencySchema, number> = { emergency: 0, same_day: 1, see_doctor: 2 }

const questionIndex = new WeakMap<ContentSetSchema, Map<string, QuestionSchema>>()
const longestPathCache = new WeakMap<ContentSetSchema, Map<string, number>>()

function getQuestionMap(content: ContentSetSchema): Map<string, QuestionSchema> {
  let map = questionIndex.get(content)
  if (map === undefined) {
    map = new Map(content.questions.map(q => [q.id, q]))
    questionIndex.set(content, map)
  }
  return map
}

function getQuestion(content: ContentSetSchema, questionId: string): QuestionSchema | undefined {
  return getQuestionMap(content).get(questionId)
}

// A comparison on a question with no answer is false, so `not` of it is true.
function evaluateCondition(condition: ConditionSchema, answers: Answers): boolean {
  if ("all" in condition) {
    return condition.all.every(c => evaluateCondition(c, answers))
  }
  if ("any" in condition) {
    return condition.any.some(c => evaluateCondition(c, answers))
  }
  if ("not" in condition) {
    return !evaluateCondition(condition.not, answers)
  }
  if (!Object.hasOwn(answers, condition.question)) {
    return false
  }
  const answer = answers[condition.question]
  switch (condition.op) {
    case "eq":
      return answer === condition.value
    case "neq":
      return answer !== condition.value
    case "in":
      return typeof answer === "string" && condition.value.includes(answer)
    case "includes":
      return Array.isArray(answer) && answer.includes(condition.value)
    case "gte":
      return typeof answer === "number" && answer >= condition.value
    case "lte":
      return typeof answer === "number" && answer <= condition.value
  }
}

function getNextQuestionId(content: ContentSetSchema, question: QuestionSchema, answers: Answers): string {
  const rule = question.next.find(r => r.when === undefined || evaluateCondition(r.when, answers))
  if (rule === undefined) {
    throw new Error(`Content ${content.id} v${content.version}: no next rule matched for "${question.id}"`)
  }
  return rule.goto
}

function walk(content: ContentSetSchema, answers: Answers): Walk {
  const path: QuestionSchema[] = []
  const active: Record<string, AnswerValue> = {}
  let id = content.startQuestionId
  while (id !== "end") {
    const question = getQuestion(content, id)
    if (question === undefined) {
      throw new Error(`Content ${content.id} v${content.version}: unknown question "${id}"`)
    }
    const answer = answers[id]
    if (!Object.hasOwn(answers, id) || answer === undefined) {
      return { path, active, current: question }
    }
    active[id] = answer
    path.push(question)
    id = getNextQuestionId(content, question, active)
  }
  return { path, active, current: undefined }
}

function findRedFlag(content: ContentSetSchema, answers: Answers): RedFlagSchema | undefined {
  const isScreened = content.screeningEndsAt === undefined || Object.hasOwn(answers, content.screeningEndsAt)
  return content.redFlags
    .filter(f => isScreened || f.referral.urgency === "emergency")
    .filter(f => evaluateCondition(f.when, answers))
    .reduce<RedFlagSchema | undefined>((top, f) =>
      top === undefined || urgencyOrder[f.referral.urgency] < urgencyOrder[top.referral.urgency] ? f : top, undefined)
}

function getNextStep(content: ContentSetSchema, answers: Answers): NextStep {
  const { active, current } = walk(content, answers)
  const redFlag = findRedFlag(content, active)
  if (redFlag !== undefined) {
    return { kind: "red_flag", redFlag }
  }
  if (current !== undefined) {
    return { kind: "question", question: current }
  }
  return { kind: "complete" }
}

function getActivePath(content: ContentSetSchema, answers: Answers): string[] {
  return walk(content, answers).path.map(q => q.id)
}

function pruneAnswers(content: ContentSetSchema, answers: Answers): Record<string, AnswerValue> {
  return walk(content, answers).active
}

function longestPathFrom(content: ContentSetSchema, questionId: string): number {
  let cache = longestPathCache.get(content)
  if (cache === undefined) {
    cache = new Map()
    longestPathCache.set(content, cache)
  }
  const cached = cache.get(questionId)
  if (cached !== undefined) {
    return cached
  }
  const question = getQuestion(content, questionId)
  if (question === undefined) {
    return 0
  }
  const rest = question.next.map(r => (r.goto === "end" ? 0 : longestPathFrom(content, r.goto)))
  const length = 1 + Math.max(...rest)
  cache.set(questionId, length)
  return length
}

function getProgress(content: ContentSetSchema, answers: Answers): Progress {
  const { path, active, current } = walk(content, answers)
  const answered = path.length
  if (current === undefined || findRedFlag(content, active) !== undefined) {
    return { answered, estimatedTotal: answered }
  }
  return { answered, estimatedTotal: answered + longestPathFrom(content, current.id) }
}

function validateAnswer(question: QuestionSchema, value: unknown): ValidationResult {
  switch (question.type) {
    case "single_choice": {
      if (typeof value !== "string" || !question.options.some(o => o.id === value)) {
        return { ok: false, error: "Choose one of the options" }
      }
      return { ok: true, value }
    }
    case "multi_choice": {
      if (!Array.isArray(value) || value.length === 0 || !value.every(v => typeof v === "string")) {
        return { ok: false, error: "Choose at least one option" }
      }
      const chosen = value
      if (new Set(chosen).size !== chosen.length) {
        return { ok: false, error: "An option was chosen more than once" }
      }
      const options = chosen.map(id => question.options.find(o => o.id === id))
      if (options.includes(undefined)) {
        return { ok: false, error: "Choose from the listed options" }
      }
      if (chosen.length > 1 && options.some(o => o?.exclusive === true)) {
        return { ok: false, error: "This option can't be combined with others" }
      }
      return { ok: true, value: chosen }
    }
    case "pain_scale": {
      if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 10) {
        return { ok: false, error: "Choose a whole number from 0 to 10" }
      }
      return { ok: true, value }
    }
    case "yes_no": {
      if (typeof value !== "boolean") {
        return { ok: false, error: "Answer yes or no" }
      }
      return { ok: true, value }
    }
  }
}

function buildResult(content: ContentSetSchema, answers: Answers): string[] {
  const { active } = walk(content, answers)
  const moduleIds = new Set<string>()
  for (const rule of content.moduleRules) {
    if (rule.when === undefined || evaluateCondition(rule.when, active)) {
      rule.modules.forEach(id => moduleIds.add(id))
    }
  }
  return [...moduleIds]
}

function getMessages(content: ContentSetSchema, answers: Answers): MessageSchema[] {
  const { active } = walk(content, answers)
  return (content.messages ?? []).filter(m => m.when === undefined || evaluateCondition(m.when, active))
}

export {
  buildResult,
  evaluateCondition,
  getActivePath,
  getMessages,
  getNextStep,
  getProgress,
  getQuestion,
  type NextStep,
  type Progress,
  pruneAnswers,
  validateAnswer,
  type ValidationResult,
}
