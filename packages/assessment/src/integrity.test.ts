import type { ConditionSchema, ContentSetSchema } from "#src/content-schema"

import { describe, expect, it } from "vitest"

import { checkContent } from "#src/integrity"
import { contentSetSchema } from "#src/content-schema"
import { getContent, listContent } from "#src/registry"

function base(): ContentSetSchema {
  const content = getContent("lower_back", 1)
  if (content === undefined) {
    throw new Error("lower_back v1 is not registered")
  }
  return JSON.parse(JSON.stringify(content)) as ContentSetSchema
}

function minimal(overrides: Partial<ContentSetSchema> = {}): ContentSetSchema {
  return {
    id: "test",
    regions: ["lower_back"],
    version: 1,
    status: "draft",
    minAppVersion: "1.0.0",
    startQuestionId: "a",
    questions: [
      { id: "a", type: "yes_no", prompt: "A?", next: [{ goto: "b" }] },
      { id: "b", type: "pain_scale", prompt: "B?", next: [{ goto: "end" }] },
    ],
    redFlags: [],
    modules: [{ id: "m", kind: "education", title: "M" }],
    moduleRules: [{ modules: ["m"] }],
    ...overrides,
  }
}

describe("registered content", () => {
  it.each(listContent().map(content => ({ name: `${content.id} v${content.version}`, content })))(
    "$name passes the integrity check",
    ({ content }) => {
      expect(checkContent(content)).toEqual([])
    },
  )

  it("lower_back v1 is placeholder-sized and covers the required paths", () => {
    const content = base()
    expect(content.questions.length).toBeGreaterThanOrEqual(10)
    expect(content.questions.length).toBeLessThanOrEqual(15)
    expect(content.questions.filter(q => q.next.length > 1).length).toBeGreaterThanOrEqual(2)
    const urgencies = content.redFlags.map(f => f.referral.urgency)
    expect(urgencies).toContain("emergency")
    expect(urgencies).toContain("see_doctor")
    expect(content.moduleRules.length).toBeGreaterThanOrEqual(3)
  })
})

describe("checkContent", () => {
  it("rejects a path that skips the last screening question", () => {
    const errors = checkContent(minimal({
      questions: [
        {
          id: "a",
          type: "yes_no",
          prompt: "A?",
          next: [{ when: { question: "a", op: "eq", value: true }, goto: "b" }, { goto: "end" }],
        },
        { id: "b", type: "pain_scale", prompt: "B?", next: [{ goto: "end" }] },
      ],
      screeningEndsAt: "b",
    }))
    expect(errors).toEqual([`test v1: a path skips the last screening question "b"`])
  })

  it("rejects an emergency red flag asked about after screening", () => {
    const errors = checkContent(minimal({
      screeningEndsAt: "a",
      redFlags: [{
        id: "late",
        when: { question: "b", op: "gte", value: 9 },
        referral: { title: "T", message: "M", urgency: "emergency" },
      }],
    }))
    expect(errors).toEqual([`test v1: emergency red flag "late" is asked about after screening ends`])
  })

  it("rejects a module that no rule recommends", () => {
    const errors = checkContent(minimal({
      modules: [
        { id: "m", kind: "education", title: "M" },
        { id: "unused", kind: "education", title: "U" },
      ],
    }))
    expect(errors).toEqual([`test v1: module "unused" is never recommended`])
  })

  it("accepts minimal content", () => {
    expect(checkContent(minimal())).toEqual([])
  })

  it("rejects duplicate question and option ids", () => {
    const content = base()
    content.questions.push({ ...content.questions[0]!, next: [{ goto: "end" }] })
    const duration = content.questions[0]
    if (duration?.type === "single_choice") {
      duration.options.push({ id: "lt_1w", label: "Again" })
    }
    const errors = checkContent(content)
    expect(errors).toContainEqual(expect.stringContaining(`duplicate question id "duration"`))
    expect(errors).toContainEqual(expect.stringContaining(`duplicate option id "lt_1w"`))
  })

  it("rejects a goto to a missing question", () => {
    const content = minimal()
    content.questions[0]!.next = [{ goto: "missing" }]
    expect(checkContent(content)).toContainEqual(expect.stringContaining(`goto "missing" doesn't exist`))
  })

  it("rejects a cycle (a goto backwards)", () => {
    const content = minimal()
    content.questions[1]!.next = [{ when: { question: "b", op: "gte", value: 5 }, goto: "a" }, { goto: "end" }]
    expect(checkContent(content)).toContainEqual(expect.stringContaining(`goto "a" must point to a later question`))
  })

  it("requires the last next rule to be unconditional", () => {
    const content = minimal()
    content.questions[1]!.next = [{ when: { question: "b", op: "gte", value: 5 }, goto: "end" }]
    expect(checkContent(content)).toContainEqual(expect.stringContaining(`last next rule must have no "when"`))
  })

  it("rejects an unconditional next rule before the last", () => {
    const content = minimal()
    content.questions[0]!.next = [{ goto: "b" }, { goto: "end" }]
    expect(checkContent(content)).toContainEqual(expect.stringContaining(`without "when" must be last`))
  })

  it("rejects branching on a later question", () => {
    const content = minimal()
    content.questions[0]!.next = [{ when: { question: "b", op: "gte", value: 5 }, goto: "end" }, { goto: "b" }]
    expect(checkContent(content)).toContainEqual(expect.stringContaining(`uses "b", which comes later`))
  })

  it("rejects unreachable questions", () => {
    const content = minimal()
    content.questions[0]!.next = [{ goto: "end" }]
    expect(checkContent(content)).toContainEqual(expect.stringContaining(`question "b" can't be reached`))
  })

  it("rejects a start question that isn't first", () => {
    expect(checkContent(minimal({ startQuestionId: "b" })))
      .toContainEqual(expect.stringContaining("start question must be listed first"))
  })

  it.each<{ name: string, when: ConditionSchema, message: string }>([
    { name: "unknown question", when: { question: "zzz", op: "eq", value: true }, message: `unknown question "zzz"` },
    {
      name: "unknown option",
      when: { question: "duration", op: "eq", value: "forever" },
      message: `unknown option "forever"`,
    },
    {
      name: "unknown option in list",
      when: { question: "duration", op: "in", value: ["lt_1w", "x"] },
      message: `unknown option "x"`,
    },
    {
      name: "includes on single choice",
      when: { question: "duration", op: "includes", value: "lt_1w" },
      message: "needs eq, neq or in",
    },
    { name: "eq on multi choice", when: { question: "screening", op: "eq", value: "none" }, message: "needs includes" },
    { name: "string on pain", when: { question: "intensity", op: "eq", value: "7" }, message: "with a number" },
    { name: "pain out of range", when: { question: "intensity", op: "gte", value: 11 }, message: "from 0 to 10" },
    { name: "number on yes/no", when: { question: "leg_pain", op: "eq", value: 1 }, message: "with true or false" },
  ])("rejects a condition with $name", ({ when, message }) => {
    const content = base()
    content.moduleRules.push({ when, modules: ["understand"] })
    expect(checkContent(content)).toContainEqual(expect.stringContaining(message))
  })

  it("rejects a red flag that matches with no answers", () => {
    const content = base()
    content.redFlags.push({
      id: "always",
      when: { not: { question: "leg_pain", op: "eq", value: true } },
      referral: { title: "T", message: "M", urgency: "see_doctor" },
    })
    expect(checkContent(content)).toContainEqual(expect.stringContaining("matches before any question is answered"))
  })

  it("rejects duplicate red flag and module ids", () => {
    const content = base()
    content.redFlags.push(content.redFlags[0]!)
    content.modules.push(content.modules[0]!)
    const errors = checkContent(content)
    expect(errors).toContainEqual(expect.stringContaining(`duplicate red flag id "cauda_equina"`))
    expect(errors).toContainEqual(expect.stringContaining(`duplicate module id "understand"`))
  })

  it("rejects the same video twice in a module", () => {
    const video = { file: "chair-stand-v1", title: "Chair stand" }
    const body = { intro: "Intro", steps: ["Step"], videos: [video, video] }
    const errors = checkContent(minimal({ modules: [{ id: "m", kind: "exercise", title: "M", body }] }))
    expect(errors).toEqual([expect.stringContaining("duplicate video \"chair-stand-v1\"")])
  })

  it("requires a fallback module rule and known modules", () => {
    const errors = checkContent(minimal({
      moduleRules: [{ when: { question: "a", op: "eq", value: true }, modules: ["m", "missing"] }],
    }))
    expect(errors).toContainEqual(expect.stringContaining("needs a fallback module rule"))
    expect(errors).toContainEqual(expect.stringContaining(`unknown module "missing"`))
  })
})

describe("contentSetSchema", () => {
  it("rejects unknown fields and bad ids", () => {
    expect(contentSetSchema.safeParse({ ...minimal(), extra: true }).success).toBe(false)
    expect(contentSetSchema.safeParse(minimal({ id: "Bad-Id" })).success).toBe(false)
  })

  it("rejects exclusive on a single choice option", () => {
    const content = minimal({
      questions: [{
        id: "a",
        type: "single_choice",
        prompt: "A?",
        options: [{ id: "x", label: "X" }, { id: "y", label: "Y", exclusive: true } as never],
        next: [{ goto: "end" }],
      }],
    })
    expect(contentSetSchema.safeParse(content).success).toBe(false)
  })

  it("rejects a video name with a path, an extension or no version", () => {
    for (const file of ["../chair-v1", "chair-stand-v1.mp4", "chair-stand"]) {
      const body = { intro: "Intro", steps: ["Step"], videos: [{ file, title: "Chair stand" }] }
      const content = minimal({ modules: [{ id: "m", kind: "exercise", title: "M", body }] })
      expect(contentSetSchema.safeParse(content).success).toBe(false)
    }
  })

  it("rejects a bad minAppVersion", () => {
    expect(contentSetSchema.safeParse(minimal({ minAppVersion: "1.0" })).success).toBe(false)
  })
})
