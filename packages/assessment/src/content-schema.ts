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

const redFlagSchema = z.strictObject({
  id: idSchema,
  when: conditionSchema,
  referral: z.strictObject({
    title: z.string().min(1),
    message: z.string().min(1),
    urgency: z.enum(["emergency", "see_doctor"]),
  }),
})

type RedFlagSchema = z.infer<typeof redFlagSchema>

const moduleSchema = z.strictObject({
  id: idSchema,
  kind: z.enum(["education", "exercise"]),
  title: z.string().min(1),
})

type ModuleSchema = z.infer<typeof moduleSchema>

const moduleRuleSchema = z.strictObject({
  when: conditionSchema.optional(),
  modules: z.array(idSchema).min(1),
})

const contentSetSchema = z.strictObject({
  id: idSchema,
  region: idSchema,
  version: z.int().positive(),
  status: z.enum(["draft", "approved"]),
  minAppVersion: z.string().regex(/^\d+\.\d+\.\d+$/, "Use MAJOR.MINOR.PATCH"),
  startQuestionId: idSchema,
  questions: z.array(questionSchema).min(1),
  redFlags: z.array(redFlagSchema),
  modules: z.array(moduleSchema).min(1),
  moduleRules: z.array(moduleRuleSchema).min(1),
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
  type ModuleSchema,
  type QuestionSchema,
  questionSchema,
  type RedFlagSchema,
}
