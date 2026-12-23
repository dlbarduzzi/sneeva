import type {
  Answers,
  AnswerValue,
  ContentSetSchema,
  QuestionSchema,
  UrgencySchema,
} from "@sneeva/assessment/content-schema"
import type { Progress } from "@sneeva/assessment/engine"
import type { RegionSchema } from "@sneeva/validators/assessment"

import { describePain } from "@sneeva/validators/assessment"
import { getActivePath, getNextStep, getProgress, getQuestion } from "@sneeva/assessment/engine"

type QuestionView =
  | { id: string, type: "single_choice", prompt: string, help: string | null, options: OptionView[] }
  | { id: string, type: "multi_choice", prompt: string, help: string | null, options: OptionView[] }
  | { id: string, type: "pain_scale", prompt: string, help: string | null }
  | { id: string, type: "yes_no", prompt: string, help: string | null }

type OptionView = {
  id: string
  label: string
  exclusive: boolean
}

type ReferralView = {
  title: string
  message: string
  urgency: UrgencySchema
}

type StepView =
  | { kind: "question", question: QuestionView, answer: AnswerValue | null, canGoBack: boolean }
  | { kind: "red_flag", referral: ReferralView }
  | { kind: "complete" }

type AssessmentStatus = "in_progress" | "completed" | "red_flagged"

type AssessmentView = {
  id: string
  status: AssessmentStatus
  step: StepView
  progress: Progress
}

type SummaryItem = {
  id: string
  label: string
  value: string
}

const regionLabels: Record<RegionSchema, string> = {
  neck: "Neck",
  shoulder_left: "Left shoulder",
  shoulder_right: "Right shoulder",
  chest: "Chest",
  abdomen: "Abdomen",
  upper_back: "Upper back",
  lower_back: "Lower back",
  hip_left: "Left hip",
  hip_right: "Right hip",
  knee_left: "Left knee",
  knee_right: "Right knee",
}

function regionLabel(region: string): string {
  return region in regionLabels ? regionLabels[region as RegionSchema] : region
}

function toQuestionView(question: QuestionSchema): QuestionView {
  const base = { id: question.id, prompt: question.prompt, help: question.help ?? null }
  switch (question.type) {
    case "single_choice":
      return {
        ...base,
        type: question.type,
        options: question.options.map(o => ({ id: o.id, label: o.label, exclusive: false })),
      }
    case "multi_choice":
      return {
        ...base,
        type: question.type,
        options: question.options.map(o => ({ id: o.id, label: o.label, exclusive: o.exclusive === true })),
      }
    case "pain_scale":
    case "yes_no":
      return { ...base, type: question.type }
  }
}

function referralFor(content: ContentSetSchema, redFlagId: string | null): ReferralView {
  const redFlag = content.redFlags.find(f => f.id === redFlagId)
  if (redFlag === undefined) {
    throw new Error(`Content ${content.id} v${content.version} has no red flag "${redFlagId}"`)
  }
  return { ...redFlag.referral }
}

function pickAnswers(answers: Answers, questionIds: string[]): Record<string, AnswerValue> {
  const picked: Record<string, AnswerValue> = {}
  for (const id of questionIds) {
    const answer = answers[id]
    if (answer !== undefined) {
      picked[id] = answer
    }
  }
  return picked
}

/** A question on the active path, with its saved answer and the progress up to it. */
function questionView(
  content: ContentSetSchema,
  answers: Answers,
  id: string,
  status: AssessmentStatus,
  question: QuestionSchema,
): AssessmentView {
  const path = getActivePath(content, answers)
  const index = path.indexOf(question.id)
  const before = index === -1 ? path : path.slice(0, index)
  return {
    id,
    status,
    step: {
      kind: "question",
      question: toQuestionView(question),
      answer: index === -1 ? null : (answers[question.id] ?? null),
      canGoBack: before.length > 0,
    },
    progress: getProgress(content, pickAnswers(answers, before)),
  }
}

/** Where the assessment stands: the first unanswered question, or how it ended. */
function currentView(
  content: ContentSetSchema,
  answers: Answers,
  row: { id: string, status: AssessmentStatus, redFlagId: string | null },
): AssessmentView {
  const progress = getProgress(content, answers)
  if (row.status === "red_flagged") {
    const referral = referralFor(content, row.redFlagId)
    return { id: row.id, status: row.status, step: { kind: "red_flag", referral }, progress }
  }
  if (row.status === "completed") {
    return { id: row.id, status: row.status, step: { kind: "complete" }, progress }
  }
  const step = getNextStep(content, answers)
  switch (step.kind) {
    case "question":
      return questionView(content, answers, row.id, row.status, step.question)
    case "red_flag":
      return {
        id: row.id,
        status: row.status,
        step: { kind: "red_flag", referral: { ...step.redFlag.referral } },
        progress,
      }
    case "complete":
      return { id: row.id, status: row.status, step: { kind: "complete" }, progress }
  }
}

function formatAnswer(question: QuestionSchema, answer: AnswerValue): string {
  switch (question.type) {
    case "yes_no":
      return answer === true ? "Yes" : "No"
    case "pain_scale":
      return typeof answer === "number" ? `${answer}/10, ${describePain(answer).toLowerCase()}` : ""
    case "single_choice":
    case "multi_choice": {
      const chosen = Array.isArray(answer) ? answer : [answer]
      return question.options
        .filter(o => chosen.includes(o.id))
        .map(o => o.label)
        .join(", ")
    }
  }
}

function buildSummary(content: ContentSetSchema, answers: Answers, region: string): SummaryItem[] {
  const items: SummaryItem[] = [{ id: "region", label: "Main pain area", value: regionLabel(region) }]
  for (const questionId of getActivePath(content, answers)) {
    const question = getQuestion(content, questionId)
    const answer = answers[questionId]
    if (question !== undefined && answer !== undefined) {
      items.push({ id: question.id, label: question.prompt, value: formatAnswer(question, answer) })
    }
  }
  return items
}

export {
  type AssessmentStatus,
  type AssessmentView,
  buildSummary,
  currentView,
  type QuestionView,
  questionView,
  referralFor,
  type ReferralView,
  regionLabel,
  regionLabels,
  type StepView,
  type SummaryItem,
}
