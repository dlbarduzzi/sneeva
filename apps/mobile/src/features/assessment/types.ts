import type { RouterOutputs } from "@sneeva/api/router"
import type { AnswerValueSchema } from "@sneeva/validators/assessment"

type AssessmentView = RouterOutputs["assessment"]["get"]
type Step = AssessmentView["step"]
type QuestionStep = Extract<Step, { kind: "question" }>
type Question = QuestionStep["question"]
type ChoiceQuestion = Extract<Question, { options: unknown }>
type Referral = Extract<Step, { kind: "red_flag" }>["referral"]
type AssessmentListItem = RouterOutputs["assessment"]["list"][number]
type AssessmentResult = RouterOutputs["assessment"]["result"]
type Answer = AnswerValueSchema

export type {
  Answer,
  AssessmentListItem,
  AssessmentResult,
  AssessmentView,
  ChoiceQuestion,
  Question,
  QuestionStep,
  Referral,
  Step,
}
