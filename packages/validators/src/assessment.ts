import * as z from "zod"

const regionIds = [
  "neck",
  "shoulder_left",
  "shoulder_right",
  "chest",
  "abdomen",
  "upper_back",
  "lower_back",
  "hip_left",
  "hip_right",
  "knee_left",
  "knee_right",
] as const

const regionSchema = z.enum(regionIds)

type RegionSchema = z.infer<typeof regionSchema>

const PAIN_MIN = 0
const PAIN_MAX = 10

const contentIdSchema = z.string().min(1).max(100)

// Only the shape is checked here; the server checks the value against the question.
const answerValueSchema = z.union([
  contentIdSchema,
  z.array(contentIdSchema).min(1).max(50),
  z.int().min(PAIN_MIN).max(PAIN_MAX),
  z.boolean(),
])

type AnswerValueSchema = z.infer<typeof answerValueSchema>

const assessmentIdSchema = z.object({
  id: z.uuid(),
})

type AssessmentIdSchema = z.infer<typeof assessmentIdSchema>

const startAssessmentSchema = z.object({
  region: regionSchema,
})

type StartAssessmentSchema = z.infer<typeof startAssessmentSchema>

const submitAnswerSchema = z.object({
  id: z.uuid(),
  questionId: contentIdSchema,
  value: answerValueSchema,
})

type SubmitAnswerSchema = z.infer<typeof submitAnswerSchema>

const goBackSchema = z.object({
  id: z.uuid(),
  questionId: contentIdSchema,
})

type GoBackSchema = z.infer<typeof goBackSchema>

function describePain(value: number): string {
  if (value === 0) {
    return "No pain"
  }
  if (value <= 3) {
    return "Mild pain"
  }
  if (value <= 6) {
    return "Moderate pain"
  }
  return "Severe pain"
}

export {
  answerValueSchema,
  type AnswerValueSchema,
  assessmentIdSchema,
  type AssessmentIdSchema,
  describePain,
  goBackSchema,
  type GoBackSchema,
  PAIN_MAX,
  PAIN_MIN,
  regionIds,
  regionSchema,
  type RegionSchema,
  startAssessmentSchema,
  type StartAssessmentSchema,
  submitAnswerSchema,
  type SubmitAnswerSchema,
}
