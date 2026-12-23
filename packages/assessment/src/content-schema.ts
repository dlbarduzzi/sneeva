import { z } from "zod"

const idSchema = z.string().regex(/^[a-z0-9_]+$/, "Use lowercase letters, digits and underscores")

const comparisonSchema = z.discriminatedUnion("op", [
  z.strictObject({
    question: idSchema,
    op: z.enum(["eq", "neq"]),
    value: z.union([z.string(), z.number(), z.boolean()]),
  }),
  z.strictObject({
    question: idSchema,
    op: z.literal("in"),
    value: z.array(z.string()).min(1),
  }),
  z.strictObject({
    question: idSchema,
    op: z.literal("includes"),
    value: z.string(),
  }),
  z.strictObject({
    question: idSchema,
    op: z.enum(["gte", "lte"]),
    value: z.number(),
  }),
])

type ComparisonSchema = z.infer<typeof comparisonSchema>

type ConditionSchema =
  | { all: ConditionSchema[] }
  | { any: ConditionSchema[] }
  | { not: ConditionSchema }
  | ComparisonSchema

const conditionSchema: z.ZodType<ConditionSchema> = z.lazy(() =>
  z.union([
    z.strictObject({ all: z.array(conditionSchema).min(1) }),
    z.strictObject({ any: z.array(conditionSchema).min(1) }),
    z.strictObject({ not: conditionSchema }),
    comparisonSchema,
  ]),
)

const nextRuleSchema = z.strictObject({
  when: conditionSchema.optional(),
  goto: idSchema,
})

const optionSchema = z.strictObject({
  id: idSchema,
  label: z.string().min(1),
})

const multiOptionSchema = optionSchema.extend({
  exclusive: z.boolean().optional(),
})

const questionBase = {
  id: idSchema,
  prompt: z.string().min(1),
  help: z.string().min(1).optional(),
  next: z.array(nextRuleSchema).min(1),
}

const questionSchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...questionBase,
    type: z.literal("single_choice"),
    options: z.array(optionSchema).min(2),
  }),
  z.strictObject({
    ...questionBase,
    type: z.literal("multi_choice"),
    options: z.array(multiOptionSchema).min(2),
  }),
  z.strictObject({ ...questionBase, type: z.literal("pain_scale") }),
  z.strictObject({ ...questionBase, type: z.literal("yes_no") }),
])

type QuestionSchema = z.infer<typeof questionSchema>

// Most urgent first: call 911, get seen today, see a doctor before exercising.
const urgencySchema = z.enum(["emergency", "same_day", "see_doctor"])

type UrgencySchema = z.infer<typeof urgencySchema>

const redFlagSchema = z.strictObject({
  id: idSchema,
  when: conditionSchema,
  referral: z.strictObject({
    title: z.string().min(1),
    message: z.string().min(1),
    urgency: urgencySchema,
  }),
})

type RedFlagSchema = z.infer<typeof redFlagSchema>

const videoSchema = z.strictObject({
  // Name of the clip without its extension; the app shows a placeholder until it's set.
  // A new take gets a new version, because apps cache clips.
  file: z.string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*-v\d+$/, "Use lowercase words and a version, like chair-stand-v1")
    .optional(),
  title: z.string().min(1),
})

type VideoSchema = z.infer<typeof videoSchema>

const moduleSchema = z.strictObject({
  id: idSchema,
  kind: z.enum(["education", "exercise"]),
  title: z.string().min(1),
  body: z.strictObject({
    intro: z.string().min(1),
    steps: z.array(z.string().min(1)).min(1),
    amount: z.string().min(1).optional(),
    videos: z.array(videoSchema).min(1).optional(),
    stopIf: z.array(z.string().min(1)).min(1).optional(),
  }).optional(),
})

type ModuleSchema = z.infer<typeof moduleSchema>

const moduleRuleSchema = z.strictObject({
  when: conditionSchema.optional(),
  modules: z.array(idSchema).min(1),
})

const messageSchema = z.strictObject({
  id: idSchema,
  when: conditionSchema.optional(),
  kind: z.enum(["insight", "follow_up"]),
  title: z.string().min(1),
  text: z.string().min(1),
})

type MessageSchema = z.infer<typeof messageSchema>

const safetyNetSchema = z.strictObject({
  emergency: z.array(z.string().min(1)).min(1),
  sameDay: z.array(z.string().min(1)).min(1),
})

type SafetyNetSchema = z.infer<typeof safetyNetSchema>

const contentSetSchema = z.strictObject({
  id: idSchema,
  regions: z.array(idSchema).min(1),
  version: z.int().positive(),
  status: z.enum(["draft", "approved"]),
  minAppVersion: z.string().regex(/^\d+\.\d+\.\d+$/, "Use MAJOR.MINOR.PATCH"),
  startQuestionId: idSchema,
  // The last safety question. Until it is answered only `emergency` red flags stop the assessment,
  // so a milder flag can't hide an emergency that hasn't been asked about yet.
  screeningEndsAt: idSchema.optional(),
  questions: z.array(questionSchema).min(1),
  redFlags: z.array(redFlagSchema),
  modules: z.array(moduleSchema).min(1),
  moduleRules: z.array(moduleRuleSchema).min(1),
  messages: z.array(messageSchema).optional(),
  safetyNet: safetyNetSchema.optional(),
})

type ContentSetSchema = z.infer<typeof contentSetSchema>

type AnswerValue = string | string[] | number | boolean

type Answers = Readonly<Record<string, AnswerValue>>

export {
  type Answers,
  type AnswerValue,
  type ComparisonSchema,
  type ConditionSchema,
  conditionSchema,
  contentSetSchema,
  type ContentSetSchema,
  type MessageSchema,
  type ModuleSchema,
  type QuestionSchema,
  questionSchema,
  type RedFlagSchema,
  type SafetyNetSchema,
  type UrgencySchema,
  type VideoSchema,
}
