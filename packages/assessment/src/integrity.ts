import type { ConditionSchema, ContentSetSchema, QuestionSchema } from "#src/content-schema"

import { evaluateCondition } from "#src/engine"

function findDuplicates(ids: string[]): string[] {
  return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))]
}

function checkComparisons(
  condition: ConditionSchema,
  where: string,
  questions: Map<string, {
    index: number
    question: QuestionSchema
  }>,
  maxIndex: number,
  errors: string[],
): void {
  if ("all" in condition || "any" in condition) {
    const children = "all" in condition ? condition.all : condition.any
    children.forEach(c => checkComparisons(c, where, questions, maxIndex, errors))
    return
  }

  if ("not" in condition) {
    checkComparisons(condition.not, where, questions, maxIndex, errors)
    return
  }

  const entry = questions.get(condition.question)
  if (entry === undefined) {
    errors.push(`${where}: unknown question "${condition.question}"`)
    return
  }

  if (entry.index > maxIndex) {
    errors.push(`${where}: uses "${condition.question}", which comes later`)
  }

  const { question } = entry
  const optionIds = "options" in question ? question.options.map(o => o.id) : []

  const unknownOptions = (ids: string[]): string[] =>
    ids.filter(id => !optionIds.includes(id))

  const bad = (expected: string): void => {
    errors.push(
      `${where}: "${condition.op}" on ${question.type} "${question.id}" needs ${expected}`,
    )
  }

  switch (question.type) {
    case "single_choice":
      if (condition.op === "eq" || condition.op === "neq") {
        if (typeof condition.value !== "string") {
          bad("an option id")
        }
        else if (unknownOptions([condition.value]).length > 0) {
          errors.push(
            `${where}: unknown option "${condition.value}" in "${question.id}"`,
          )
        }
      }
      else if (condition.op === "in") {
        unknownOptions(condition.value).forEach(id =>
          errors.push(`${where}: unknown option "${id}" in "${question.id}"`))
      }
      else {
        bad("eq, neq or in")
      }
      break
    case "multi_choice":
      if (condition.op !== "includes") {
        bad("includes")
      }
      else if (unknownOptions([condition.value]).length > 0) {
        errors.push(
          `${where}: unknown option "${condition.value}" in "${question.id}"`,
        )
      }
      break
    case "pain_scale":
      if (
        condition.op === "in"
        || condition.op === "includes"
        || typeof condition.value !== "number"
      ) {
        bad("eq, neq, gte or lte with a number")
      }
      else if (!Number.isInteger(
        condition.value,
      ) || condition.value < 0 || condition.value > 10) {
        bad("a whole number from 0 to 10")
      }
      break
    case "yes_no":
      if (
        (condition.op !== "eq" && condition.op !== "neq")
        || typeof condition.value !== "boolean"
      ) {
        bad("eq or neq with true or false")
      }
      break
  }
}

/**
 * Returns every problem found; an empty list means the content is usable.
 * Questions must be listed in flow order: each `goto` points to a later question
 * or "end", which rules out cycles and guarantees every path ends.
 */
function checkContent(content: ContentSetSchema): string[] {
  const name = `${content.id} v${content.version}`
  const errors: string[] = []

  const questions = new Map(content.questions.map((question, index) => [
    question.id,
    { question, index },
  ]))

  const lastIndex = content.questions.length - 1

  findDuplicates(content.questions.map(q => q.id)).forEach(id =>
    errors.push(`${name}: duplicate question id "${id}"`))
  if (!questions.has(content.startQuestionId)) {
    errors.push(`${name}: start question "${content.startQuestionId}" doesn't exist`)
  }
  else if (questions.get(content.startQuestionId)?.index !== 0) {
    errors.push(`${name}: the start question must be listed first`)
  }

  content.questions.forEach((question, index) => {
    const where = `${name}, question "${question.id}"`
    if ("options" in question) {
      findDuplicates(question.options.map(o => o.id)).forEach(id =>
        errors.push(`${where}: duplicate option id "${id}"`))
    }
    question.next.forEach((rule, ruleIndex) => {
      const isLast = ruleIndex === question.next.length - 1
      if (rule.when === undefined && !isLast) {
        errors.push(`${where}: a next rule without "when" must be last`)
      }
      if (rule.when !== undefined && isLast) {
        errors.push(`${where}: the last next rule must have no "when"`)
      }
      if (rule.when !== undefined) {
        checkComparisons(rule.when, `${where}, next`, questions, index, errors)
      }
      if (rule.goto !== "end") {
        const target = questions.get(rule.goto)
        if (target === undefined) {
          errors.push(`${where}: goto "${rule.goto}" doesn't exist`)
        }
        else if (target.index <= index) {
          errors.push(`${where}: goto "${rule.goto}" must point to a later question`)
        }
      }
    })
  })

  const reachable = new Set<string>()
  const queue = [content.startQuestionId]
  while (queue.length > 0) {
    const id = queue.pop()
    if (id === undefined || id === "end" || reachable.has(id)) {
      continue
    }
    reachable.add(id)
    questions.get(id)?.question.next.forEach(r => queue.push(r.goto))
  }
  content.questions.filter(q => !reachable.has(q.id)).forEach(q =>
    errors.push(`${name}: question "${q.id}" can't be reached`))

  findDuplicates(content.redFlags.map(f => f.id)).forEach(id =>
    errors.push(`${name}: duplicate red flag id "${id}"`))
  content.redFlags.forEach((flag) => {
    const where = `${name}, red flag "${flag.id}"`
    checkComparisons(flag.when, where, questions, lastIndex, errors)
    if (evaluateCondition(flag.when, {})) {
      errors.push(`${where}: matches before any question is answered`)
    }
  })

  const moduleIds = content.modules.map(m => m.id)
  findDuplicates(moduleIds).forEach(id => errors.push(`${name}: duplicate module id "${id}"`))
  if (!content.moduleRules.some(r => r.when === undefined)) {
    errors.push(`${name}: needs a fallback module rule (one without "when")`)
  }
  content.moduleRules.forEach((rule, i) => {
    const where = `${name}, module rule ${i + 1}`
    if (rule.when !== undefined) {
      checkComparisons(rule.when, where, questions, lastIndex, errors)
    }
    rule.modules.filter(id => !moduleIds.includes(id)).forEach(id =>
      errors.push(`${where}: unknown module "${id}"`))
  })

  return errors
}

export { checkContent }
