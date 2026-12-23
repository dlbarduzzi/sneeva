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
type CompletedResult = Extract<AssessmentResult, { status: "completed" }>
type AssessmentModule = CompletedResult["modules"][number]
type ModuleVideo = NonNullable<AssessmentModule["body"]>["videos"][number]
type ResultMessage = CompletedResult["messages"][number]
type SafetyNet = NonNullable<CompletedResult["safetyNet"]>
type Answer = AnswerValueSchema

export type {
  Answer,
  AssessmentListItem,
  AssessmentModule,
  AssessmentResult,
  AssessmentView,
  ChoiceQuestion,
  CompletedResult,
  ModuleVideo,
  Question,
  QuestionStep,
  Referral,
  ResultMessage,
  SafetyNet,
  Step,
}
