import type { Answers, ContentSetSchema, QuestionSchema } from "#src/content-schema"

import { describe, expect, it } from "vitest"

import {
  buildResult,
  evaluateCondition,
  getActivePath,
  getNextStep,
  getProgress,
  getQuestion,
  pruneAnswers,
  validateAnswer,
} from "#src/engine"
import { getContent } from "#src/registry"

function lowerBack(): ContentSetSchema {
  const content = getContent("lower_back", 1)
  if (content === undefined) {
    throw new Error("lower_back v1 is not registered")
  }
  return content
}

function question(id: string): QuestionSchema {
  const q = getQuestion(lowerBack(), id)
  if (q === undefined) {
    throw new Error(`No question ${id}`)
  }
  return q
}

const shortPath: Answers = {
  duration: "lt_1w",
  screening: ["none"],
  onset: "gradual",
  leg_pain: false,
  aggravators: ["standing"],
  intensity: 3,
  daily_impact: "little",
  previous_episode: false,
  goal: "work",
}

const longPath: Answers = {
  duration: "gt_3m",
  screening: ["none"],
  onset: "lifting_twisting",
  leg_pain: true,
  leg_extent: "below_knee",
  leg_weakness: false,
  aggravators: ["sitting", "bending"],
  sitting_hours: "gt_8h",
  intensity: 8,
  daily_impact: "some",
  previous_episode: true,
  goal: "exercise",
}

describe("getNextStep", () => {
  it("starts at the start question", () => {
    expect(getNextStep(lowerBack(), {})).toEqual({ kind: "question", question: question("duration") })
  })

  it("completes the short path", () => {
    const content = lowerBack()
    expect(getNextStep(content, shortPath)).toEqual({ kind: "complete" })
    expect(getActivePath(content, shortPath)).toEqual([
      "duration",
      "screening",
      "onset",
      "leg_pain",
      "aggravators",
      "intensity",
      "daily_impact",
      "previous_episode",
      "goal",
    ])
  })

  it("completes the long path", () => {
    const content = lowerBack()
    expect(getNextStep(content, longPath)).toEqual({ kind: "complete" })
    expect(getActivePath(content, longPath)).toEqual(content.questions.map(q => q.id))
  })

  it("branches to the leg questions on yes", () => {
    const step = getNextStep(lowerBack(), { ...pick(shortPath, 3), leg_pain: true })
    expect(step).toMatchObject({ kind: "question", question: { id: "leg_extent" } })
  })

  it("skips the leg questions on no", () => {
    const step = getNextStep(lowerBack(), { ...pick(shortPath, 3), leg_pain: false })
    expect(step).toMatchObject({ kind: "question", question: { id: "aggravators" } })
  })

  it("branches on a multi choice answer that includes sitting", () => {
    const base = pick(shortPath, 4)
    expect(getNextStep(lowerBack(), { ...base, aggravators: ["lifting", "sitting"] }))
      .toMatchObject({ kind: "question", question: { id: "sitting_hours" } })
    expect(getNextStep(lowerBack(), { ...base, aggravators: ["lifting"] }))
      .toMatchObject({ kind: "question", question: { id: "intensity" } })
  })
})

describe("red flags", () => {
  const afterDuration: Answers = { duration: "1_4w" }

  it("stops for urgent care on groin numbness or bladder changes", () => {
    const step = getNextStep(lowerBack(), { ...afterDuration, screening: ["saddle_bladder"] })
    expect(step).toMatchObject({
      kind: "red_flag",
      redFlag: { id: "cauda_equina", referral: { urgency: "emergency" } },
    })
  })

  it.each([["fever_weight"], ["constant_pain"]])("refers to a doctor on %s", (option) => {
    const step = getNextStep(lowerBack(), { ...afterDuration, screening: [option] })
    expect(step).toMatchObject({ kind: "red_flag", redFlag: { id: "systemic", referral: { urgency: "see_doctor" } } })
  })

  it("prefers the emergency referral when several match", () => {
    const step = getNextStep(lowerBack(), { ...afterDuration, screening: ["fever_weight", "saddle_bladder"] })
    expect(step).toMatchObject({ kind: "red_flag", redFlag: { id: "cauda_equina" } })
  })

  it("refers to a doctor on leg weakness", () => {
    const answers = { ...pick(longPath, 5), leg_weakness: true }
    expect(getNextStep(lowerBack(), answers)).toMatchObject({ kind: "red_flag", redFlag: { id: "leg_weakness" } })
  })

  it("is checked before branching, even with later answers saved", () => {
    const step = getNextStep(lowerBack(), { ...shortPath, screening: ["constant_pain"] })
    expect(step).toMatchObject({ kind: "red_flag", redFlag: { id: "systemic" } })
  })

  it("ignores answers that are no longer on the active path", () => {
    const answers = { ...shortPath, leg_weakness: true }
    expect(getNextStep(lowerBack(), answers)).toEqual({ kind: "complete" })
  })

  it("picks the first match in content order when none is an emergency", () => {
    const content = lowerBack()
    const answers = { ...pick(longPath, 5), screening: ["fever_weight"], leg_weakness: true }
    expect(getNextStep(content, answers)).toMatchObject({ kind: "red_flag", redFlag: { id: "systemic" } })
  })
})

describe("pruneAnswers", () => {
  it("drops the leg answers after leg pain changes to no", () => {
    const pruned = pruneAnswers(lowerBack(), { ...longPath, leg_pain: false })
    expect(pruned).not.toHaveProperty("leg_extent")
    expect(pruned).not.toHaveProperty("leg_weakness")
    expect(pruned).toHaveProperty("aggravators")
  })

  it("drops sitting hours when sitting is no longer chosen", () => {
    const pruned = pruneAnswers(lowerBack(), { ...longPath, aggravators: ["bending"] })
    expect(pruned).not.toHaveProperty("sitting_hours")
    expect(pruned).toHaveProperty("intensity", 8)
  })

  it("drops answers past the first unanswered question", () => {
    const answers = Object.fromEntries(Object.entries(longPath).filter(([id]) => id !== "leg_extent"))
    expect(Object.keys(pruneAnswers(lowerBack(), answers))).toEqual([
      "duration",
      "screening",
      "onset",
      "leg_pain",
    ])
  })

  it("drops answers to unknown questions", () => {
    expect(pruneAnswers(lowerBack(), { ...shortPath, removed_question: true })).toEqual(shortPath)
  })
})

describe("getProgress", () => {
  it("estimates the longest path at the start", () => {
    expect(getProgress(lowerBack(), {})).toEqual({ answered: 0, estimatedTotal: 12 })
  })

  it("shrinks the estimate once a branch is skipped", () => {
    expect(getProgress(lowerBack(), pick(shortPath, 4))).toEqual({ answered: 4, estimatedTotal: 10 })
  })

  it("equals the answered count when complete", () => {
    expect(getProgress(lowerBack(), shortPath)).toEqual({ answered: 9, estimatedTotal: 9 })
  })

  it("equals the answered count on a red flag", () => {
    expect(getProgress(lowerBack(), { duration: "lt_1w", screening: ["saddle_bladder"] }))
      .toEqual({ answered: 2, estimatedTotal: 2 })
  })
})

describe("buildResult", () => {
  it("returns the fallback and matching modules for the short path", () => {
    expect(buildResult(lowerBack(), shortPath)).toEqual(["understand", "mobility", "stay_active"])
  })

  it("returns more modules for the long path", () => {
    expect(buildResult(lowerBack(), longPath)).toEqual([
      "understand",
      "mobility",
      "endurance",
      "leg_pain",
      "hip_hinge",
      "sitting",
      "pacing",
      "flare_plan",
    ])
  })

  it("ignores stale answers off the active path", () => {
    expect(buildResult(lowerBack(), { ...shortPath, leg_extent: "below_knee", sitting_hours: "gt_8h" }))
      .toEqual(["understand", "mobility", "stay_active"])
  })

  it("deduplicates modules named by several rules", () => {
    const content: ContentSetSchema = {
      ...lowerBack(),
      moduleRules: [{ modules: ["understand"] }, { modules: ["understand", "mobility"] }],
    }
    expect(buildResult(content, shortPath)).toEqual(["understand", "mobility"])
  })
})

describe("validateAnswer", () => {
  it("accepts a listed single choice option only", () => {
    expect(validateAnswer(question("duration"), "lt_1w")).toEqual({ ok: true, value: "lt_1w" })
    expect(validateAnswer(question("duration"), "forever").ok).toBe(false)
    expect(validateAnswer(question("duration"), ["lt_1w"]).ok).toBe(false)
  })

  it("accepts multi choice options", () => {
    expect(validateAnswer(question("aggravators"), ["sitting", "lifting"]).ok).toBe(true)
    expect(validateAnswer(question("aggravators"), ["none"]).ok).toBe(true)
  })

  it.each([
    { name: "empty", value: [] },
    { name: "not an array", value: "sitting" },
    { name: "unknown option", value: ["sitting", "running"] },
    { name: "duplicate", value: ["sitting", "sitting"] },
    { name: "exclusive with others", value: ["none", "sitting"] },
    { name: "non-string", value: ["sitting", 1] },
  ])("rejects a multi choice answer: $name", ({ value }) => {
    expect(validateAnswer(question("aggravators"), value).ok).toBe(false)
  })

  it.each([0, 5, 10])("accepts pain %i", (value) => {
    expect(validateAnswer(question("intensity"), value)).toEqual({ ok: true, value })
  })

  it.each([-1, 11, 4.5, Number.NaN, "5", null, undefined])("rejects pain %s", (value) => {
    expect(validateAnswer(question("intensity"), value).ok).toBe(false)
  })

  it("accepts booleans only for yes/no", () => {
    expect(validateAnswer(question("leg_pain"), true).ok).toBe(true)
    expect(validateAnswer(question("leg_pain"), false).ok).toBe(true)
    expect(validateAnswer(question("leg_pain"), "yes").ok).toBe(false)
    expect(validateAnswer(question("leg_pain"), 1).ok).toBe(false)
  })
})

describe("evaluateCondition", () => {
  it("treats a comparison on an unanswered question as false", () => {
    expect(evaluateCondition({ question: "leg_pain", op: "neq", value: true }, {})).toBe(false)
    expect(evaluateCondition({ not: { question: "leg_pain", op: "eq", value: true } }, {})).toBe(true)
  })

  it("combines with all and any", () => {
    const answers = { intensity: 7, leg_pain: false }
    expect(evaluateCondition({
      all: [
        { question: "intensity", op: "gte", value: 7 },
        { question: "leg_pain", op: "eq", value: false },
      ],
    }, answers)).toBe(true)
    expect(evaluateCondition({
      any: [
        { question: "intensity", op: "lte", value: 6 },
        { question: "leg_pain", op: "eq", value: true },
      ],
    }, answers)).toBe(false)
  })
})

function pick(answers: Answers, count: number): Answers {
  return Object.fromEntries(Object.entries(answers).slice(0, count))
}
