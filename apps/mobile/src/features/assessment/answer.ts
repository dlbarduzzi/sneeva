import type { Answer, ChoiceQuestion, Question } from "@/features/assessment/types"

const KNOWN_TYPES = new Set<string>(["single_choice", "multi_choice", "pain_scale", "yes_no"])

function isKnownQuestionType(question: Question): boolean {
  return KNOWN_TYPES.has(question.type)
}

function isAnswered(answer: Answer | null): answer is Answer {
  return Array.isArray(answer) ? answer.length > 0 : answer !== null
}

function isOptionSelected(answer: Answer | null, optionId: string): boolean {
  return Array.isArray(answer) ? answer.includes(optionId) : answer === optionId
}

function nextChoiceAnswer(question: ChoiceQuestion, answer: Answer | null, optionId: string): Answer {
  if (question.type !== "multi_choice") {
    return optionId
  }
  const current = Array.isArray(answer) ? answer : []
  if (current.includes(optionId)) {
    return current.filter(id => id !== optionId)
  }
  const option = question.options.find(o => o.id === optionId)
  if (option?.exclusive === true) {
    return [optionId]
  }
  const exclusiveIds = new Set(question.options.filter(o => o.exclusive).map(o => o.id))
  return [...current.filter(id => !exclusiveIds.has(id)), optionId]
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

export { formatShortDate, isAnswered, isKnownQuestionType, isOptionSelected, nextChoiceAnswer }
