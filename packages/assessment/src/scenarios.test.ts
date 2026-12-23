import type { Answers, AnswerValue, ContentSetSchema, QuestionSchema } from "#src/content-schema"

import { describe, expect, it } from "vitest"

import { getContent } from "#src/registry"
import { buildResult, evaluateCondition, getMessages, getNextStep, validateAnswer } from "#src/engine"

type Outcome = {
  answers: Answers
  asked: string[]
  redFlagId: string | null
  urgency: string | null
  modules: string[]
  messages: string[]
}

function load(id: string, version: number): ContentSetSchema {
  const content = getContent(id, version)
  if (content === undefined) {
    throw new Error(`${id} v${version} is not registered`)
  }
  return content
}

/** Answers question by question, as the app does, until the assessment ends. */
function run(content: ContentSetSchema, answer: (question: QuestionSchema) => AnswerValue): Outcome {
  const answers: Record<string, AnswerValue> = {}
  const asked: string[] = []
  for (;;) {
    const step = getNextStep(content, answers)
    if (step.kind !== "question") {
      const redFlag = step.kind === "red_flag" ? step.redFlag : null
      return {
        answers,
        asked,
        redFlagId: redFlag?.id ?? null,
        urgency: redFlag?.referral.urgency ?? null,
        modules: redFlag === null ? buildResult(content, answers) : [],
        messages: redFlag === null ? getMessages(content, answers).map(m => m.id) : [],
      }
    }
    const value = answer(step.question)
    const result = validateAnswer(step.question, value)
    if (!result.ok) {
      throw new Error(`${step.question.id}: ${result.error} (${JSON.stringify(value)})`)
    }
    answers[step.question.id] = result.value
    asked.push(step.question.id)
  }
}

function runWith(content: ContentSetSchema, defaults: Answers, overrides: Answers): Outcome {
  Object.keys(overrides).forEach((id) => {
    if (!content.questions.some(q => q.id === id)) {
      throw new Error(`Unknown question ${id}`)
    }
  })
  return run(content, (question) => {
    const value = overrides[question.id] ?? defaults[question.id]
    if (value === undefined) {
      throw new Error(`No answer for ${question.id}`)
    }
    return value
  })
}

const back = load("lower_back", 2)
const neck = load("neck", 1)
const knee = load("knee", 1)

// Mild, uncomplicated pain with every safety question clear.
const backDefaults: Answers = {
  bladder_bowel: false,
  saddle_numbness: false,
  leg_weakness: "none",
  leg_symptoms: "none",
  urgent_signs: ["none"],
  age: "18_44",
  injury: "none",
  health_history: ["none"],
  general_signs: ["none"],
  duration: "lt_2w",
  trend: "better",
  onset: "gradual",
  aggravators: ["none"],
  cough: false,
  sitting_tolerance: "30_60",
  easers: ["heat"],
  morning_stiffness: "none",
  pain_now: 2,
  pain_worst: 4,
  daily_impact: "little",
  movement_worry: false,
  stress_sleep: ["fine"],
  previous_episode: false,
  lean_back: "same",
  bend_forward: "same",
  goal: "daily_tasks",
}

const neckDefaults: Answers = {
  emergency_signs: ["none"],
  infection_signs: ["none"],
  injury: "none",
  injury_signs: ["none"],
  coordination: ["none"],
  arm_symptoms: "none",
  arm_weakness: "none",
  age: "18_49",
  headache: "none",
  health_history: ["none"],
  general_signs: ["none"],
  duration: "lt_2w",
  trend: "better",
  aggravators: ["none"],
  screen_hours: "lt_3h",
  easers: ["heat"],
  pain_now: 2,
  pain_worst: 4,
  daily_impact: "little",
  movement_worry: false,
  stress_sleep: ["fine"],
  previous_episode: false,
  turn_head: "easy",
  goal: "daily_tasks",
}

const kneeDefaults: Answers = {
  emergency_signs: ["none"],
  joint_signs: ["none"],
  walk_steps: true,
  motion: "full",
  injury: false,
  injury_signs: ["none"],
  giving_way: "no",
  age: "18_44",
  health_history: ["none"],
  general_signs: ["none"],
  location: "all_over",
  hip_pain: false,
  duration: "lt_2w",
  trend: "better",
  swelling: "none",
  load_change: false,
  aggravators: ["none"],
  morning_stiffness: "none",
  pain_now: 2,
  pain_worst: 4,
  daily_impact: "little",
  movement_worry: false,
  previous_episode: false,
  sit_to_stand: "easy",
  goal: "daily_tasks",
}

type FlagCase = [redFlagId: string, urgency: string, overrides: Answers]

const flagCases: { content: ContentSetSchema, defaults: Answers, cases: FlagCase[] }[] = [
  {
    content: back,
    defaults: backDefaults,
    cases: [
      ["bladder_bowel", "emergency", { bladder_bowel: true }],
      ["saddle_numbness", "emergency", { saddle_numbness: true }],
      ["leg_weakness_severe", "emergency", { leg_weakness: "worsening" }],
      ["leg_weakness_severe", "emergency", { leg_weakness: "both" }],
      ["both_legs", "emergency", { leg_symptoms: "both" }],
      ["chest_or_vascular", "emergency", { urgent_signs: ["chest"] }],
      ["chest_or_vascular", "emergency", { urgent_signs: ["fever", "tearing"] }],
      ["major_injury", "emergency", { injury: "major" }],
      ["fever", "same_day", { urgent_signs: ["fever"] }],
      ["urine", "same_day", { urgent_signs: ["urine"] }],
      ["possible_fracture", "same_day", { injury: "minor", age: "65_plus" }],
      ["possible_fracture", "same_day", { injury: "minor", health_history: ["bones"] }],
      ["possible_fracture", "same_day", { injury: "minor", health_history: ["steroids"] }],
      ["worsening_fast", "same_day", { trend: "much_worse" }],
      ["severe_unrelieved", "same_day", { easers: ["nothing"], pain_now: 9 }],
      ["under_18", "see_doctor", { age: "under_18" }],
      ["pregnant", "see_doctor", { health_history: ["pregnant"] }],
      ["leg_weakness_mild", "see_doctor", { leg_weakness: "mild" }],
      ["health_history", "see_doctor", { health_history: ["cancer"] }],
      ["health_history", "see_doctor", { health_history: ["bones"] }],
      ["health_history", "see_doctor", { health_history: ["steroids"] }],
      ["health_history", "see_doctor", { health_history: ["immune"] }],
      ["health_history", "see_doctor", { health_history: ["surgery"] }],
      ["general_signs", "see_doctor", { general_signs: ["weight_loss"] }],
      ["general_signs", "see_doctor", { general_signs: ["night_sweats"] }],
      ["general_signs", "see_doctor", { general_signs: ["night_pain"] }],
      ["general_signs", "see_doctor", { general_signs: ["lump"] }],
    ],
  },
  {
    content: neck,
    defaults: neckDefaults,
    cases: [
      ["stroke_or_cardiac", "emergency", { emergency_signs: ["stroke"] }],
      ["stroke_or_cardiac", "emergency", { emergency_signs: ["vision"] }],
      ["stroke_or_cardiac", "emergency", { emergency_signs: ["balance"] }],
      ["stroke_or_cardiac", "emergency", { emergency_signs: ["sudden_pain"] }],
      ["stroke_or_cardiac", "emergency", { emergency_signs: ["chest"] }],
      ["meningitis", "emergency", { infection_signs: ["fever", "chin_to_chest"] }],
      ["meningitis", "emergency", { infection_signs: ["light_confusion"] }],
      ["major_injury", "emergency", { injury: "major" }],
      ["injury_signs", "emergency", { injury: "minor", injury_signs: ["midline"] }],
      ["injury_signs", "emergency", { injury: "minor", injury_signs: ["cannot_turn"] }],
      ["injury_signs", "emergency", { injury: "minor", injury_signs: ["tingling"] }],
      ["injury_signs", "emergency", { injury: "minor", injury_signs: ["head_injury"] }],
      ["bladder", "emergency", { coordination: ["bladder"] }],
      ["infection", "same_day", { infection_signs: ["fever"] }],
      ["infection", "same_day", { infection_signs: ["chin_to_chest"] }],
      ["injury_over_65", "same_day", { injury: "minor", age: "65_plus" }],
      ["injury_fragile", "same_day", { injury: "minor", health_history: ["bones"] }],
      ["spinal_cord", "same_day", { coordination: ["hands"] }],
      ["spinal_cord", "same_day", { coordination: ["walking"] }],
      ["spinal_cord", "same_day", { coordination: ["shocks"] }],
      ["both_arms", "same_day", { arm_symptoms: "both" }],
      ["arm_weakness_worsening", "same_day", { arm_symptoms: "upper_arm", arm_weakness: "worsening" }],
      ["temporal_headache", "same_day", { headache: "temple" }],
      ["temporal_headache", "same_day", { headache: "new", age: "50_64" }],
      ["worsening_fast", "same_day", { trend: "much_worse" }],
      ["dizzy_on_turning", "same_day", { turn_head: "dizzy" }],
      ["severe_unrelieved", "same_day", { easers: ["nothing"], pain_now: 10 }],
      ["under_18", "see_doctor", { age: "under_18" }],
      ["swallowing", "see_doctor", { infection_signs: ["swallowing"] }],
      ["arm_weakness_mild", "see_doctor", { arm_symptoms: "below_elbow", arm_weakness: "mild" }],
      ["new_headache", "see_doctor", { headache: "new" }],
      ["health_history", "see_doctor", { health_history: ["cancer"] }],
      ["health_history", "see_doctor", { health_history: ["joints"] }],
      ["health_history", "see_doctor", { health_history: ["surgery"] }],
      ["general_signs", "see_doctor", { general_signs: ["night_pain"] }],
    ],
  },
  {
    content: knee,
    defaults: kneeDefaults,
    cases: [
      ["emergency_signs", "emergency", { emergency_signs: ["breathing"] }],
      ["emergency_signs", "emergency", { emergency_signs: ["deformed"] }],
      ["emergency_signs", "emergency", { emergency_signs: ["cold_foot"] }],
      ["joint_infection", "emergency", { joint_signs: ["hot_red", "fever"] }],
      ["high_force_injury", "emergency", { injury: true, injury_signs: ["high_force"] }],
      ["hot_or_unwell", "same_day", { joint_signs: ["hot_red"] }],
      ["hot_or_unwell", "same_day", { joint_signs: ["fever"] }],
      ["possible_clot", "same_day", { joint_signs: ["calf"] }],
      ["cannot_walk", "same_day", { walk_steps: false }],
      ["cannot_bend", "same_day", { motion: "under_90" }],
      ["cannot_bend", "same_day", { motion: "locked" }],
      ["bone_pain", "same_day", { injury: true, injury_signs: ["bone_pain"] }],
      ["injury_bleeding", "same_day", { injury: true, health_history: ["blood"] }],
      ["clot_risk_back", "same_day", { health_history: ["clots"], location: "back" }],
      ["worsening_fast", "same_day", { trend: "much_worse" }],
      ["swollen_after_surgery", "same_day", { swelling: "little", health_history: ["surgery"] }],
      ["severe", "same_day", { pain_now: 9 }],
      ["under_18", "see_doctor", { age: "under_18" }],
      ["significant_injury", "see_doctor", { injury: true, injury_signs: ["pop"] }],
      ["significant_injury", "see_doctor", { injury: true, injury_signs: ["fast_swelling"] }],
      ["injury_over_55", "see_doctor", { injury: true, age: "55_plus" }],
      ["gives_way", "see_doctor", { giving_way: "gives_way" }],
      ["health_history", "see_doctor", { health_history: ["replacement"] }],
      ["health_history", "see_doctor", { health_history: ["immune"] }],
      ["general_signs", "see_doctor", { general_signs: ["lump"] }],
      ["several_joints", "see_doctor", { general_signs: ["other_joints"] }],
      ["large_swelling", "see_doctor", { swelling: "a_lot" }],
    ],
  },
]

describe.each(flagCases)("$content.id v$content.version safety stops", ({ content, defaults, cases }) => {
  it.each(cases)("%s: %s for %j", (redFlagId, urgency, overrides) => {
    expect(runWith(content, defaults, overrides)).toMatchObject({ redFlagId, urgency })
  })

  it("has a case for every red flag", () => {
    const covered = new Set(cases.map(([id]) => id))
    expect(content.redFlags.map(f => f.id).filter(id => !covered.has(id))).toEqual([])
  })

  it("finishes when every safety question is clear", () => {
    expect(runWith(content, defaults, {}).redFlagId).toBeNull()
  })
})

describe("safety stop order", () => {
  it("still asks about emergencies after a milder answer", () => {
    expect(runWith(back, backDefaults, { leg_weakness: "mild", urgent_signs: ["chest"] }))
      .toMatchObject({ redFlagId: "chest_or_vascular", urgency: "emergency" })
    expect(runWith(neck, neckDefaults, { infection_signs: ["fever"], coordination: ["bladder"] }))
      .toMatchObject({ redFlagId: "bladder", urgency: "emergency" })
    expect(runWith(knee, kneeDefaults, { walk_steps: false, injury: true, injury_signs: ["high_force"] }))
      .toMatchObject({ redFlagId: "high_force_injury", urgency: "emergency" })
  })

  it("stops for an emergency without asking anything else", () => {
    expect(runWith(back, backDefaults, { bladder_bowel: true }).asked).toEqual(["bladder_bowel"])
    expect(runWith(neck, neckDefaults, { emergency_signs: ["stroke"] }).asked).toEqual(["emergency_signs"])
  })

  it("stops for milder flags as soon as screening ends", () => {
    expect(runWith(back, backDefaults, { leg_weakness: "mild" }).asked.at(-1)).toBe("general_signs")
  })

  it("chooses same-day care over a routine doctor visit", () => {
    expect(runWith(back, backDefaults, { health_history: ["cancer"], urgent_signs: ["fever"] }))
      .toMatchObject({ redFlagId: "fever", urgency: "same_day" })
  })
})

describe("lower_back v2 results", () => {
  it("matches the PT's sample evaluation", () => {
    const outcome = runWith(back, backDefaults, {
      leg_symptoms: "buttock",
      duration: "2_6w",
      trend: "same",
      onset: "lifting",
      aggravators: ["sitting", "bending", "getting_up"],
      cough: true,
      sitting_tolerance: "15_30",
      easers: ["walking", "lying", "heat"],
      morning_stiffness: "short",
      pain_now: 3,
      pain_worst: 7,
      daily_impact: "some",
      movement_worry: true,
      stress_sleep: ["poor_sleep", "stress"],
      previous_episode: true,
      lean_back: "better",
      bend_forward: "worse",
      goal: "sitting",
    })
    expect(outcome.redFlagId).toBeNull()
    expect(outcome.modules).toEqual([
      "understand",
      "standing_extensions",
      "walking",
      "hip_hinge",
      "sitting_breaks",
      "moving_safely",
      "pacing",
      "sleep_stress",
      "flare_plan",
    ])
    expect(outcome.messages).toContain("prefers_back")
  })

  it.each(["same", "worse", "leg", "skipped"])("never recommends back bends when leaning back is %s", (lean_back) => {
    expect(runWith(back, backDefaults, { lean_back }).modules).not.toContain("standing_extensions")
  })

  it("recommends knees to chest only when bending forward is the better direction", () => {
    expect(runWith(back, backDefaults, { lean_back: "worse", bend_forward: "better" }).modules)
      .toContain("knees_to_chest")
    expect(runWith(back, backDefaults, { lean_back: "better", bend_forward: "better" }).modules)
      .not
      .toContain("knees_to_chest")
  })

  it("asks about coughing only when bending makes it worse", () => {
    expect(runWith(back, backDefaults, { aggravators: ["bending"] }).asked).toContain("cough")
    expect(runWith(back, backDefaults, { aggravators: ["sitting"] }).asked).not.toContain("cough")
  })

  it("skips the movement checks when pain is severe", () => {
    const outcome = runWith(back, backDefaults, { pain_now: 8 })
    expect(outcome.asked).not.toContain("lean_back")
    expect(outcome.modules).toContain("gentle_mobility")
  })

  it("advises a visit for symptoms below the knee", () => {
    expect(runWith(back, backDefaults, { leg_symptoms: "below_knee" }).messages).toContain("see_pt_leg")
  })
})

describe("neck v1 results", () => {
  it("skips the head turning check and strength work after a recent injury", () => {
    const outcome = runWith(neck, neckDefaults, { injury: "minor" })
    expect(outcome.asked).not.toContain("turn_head")
    expect(outcome.modules).toContain("after_strain")
    expect(outcome.modules).not.toContain("strength")
    expect(outcome.modules).not.toContain("chin_nods")
  })

  it("doesn't recommend turning when it sends pain into the arm", () => {
    const outcome = runWith(neck, neckDefaults, { turn_head: "arm" })
    expect(outcome.modules).not.toContain("gentle_turns")
    expect(outcome.messages).toContain("see_pt_arm")
  })

  it("covers a desk worker with long-lasting pain", () => {
    const outcome = runWith(neck, neckDefaults, {
      duration: "gt_12m",
      trend: "same",
      aggravators: ["screens"],
      screen_hours: "gt_6h",
      turn_head: "both_sides",
      goal: "work",
    })
    expect(outcome.modules).toEqual([
      "understand",
      "gentle_turns",
      "chin_nods",
      "shoulder_blades",
      "strength",
      "screen_setup",
      "flare_plan",
    ])
    expect(outcome.messages).toEqual(["see_pt_not_improving", "stiff_turning", "screen_load", "check_in"])
  })
})

describe("knee v1 results", () => {
  it("covers a runner who did too much", () => {
    const outcome = runWith(knee, kneeDefaults, {
      location: "front",
      duration: "2_6w",
      load_change: true,
      aggravators: ["stairs", "running"],
      goal: "running",
    })
    expect(outcome.modules).toEqual([
      "understand",
      "hip_strength",
      "chair_squats",
      "step_ups",
      "low_impact",
      "stairs",
      "return_to_running",
    ])
    expect(outcome.messages).toEqual(["load_spike", "bent_knee", "check_in"])
  })

  it("keeps loaded exercises away from a recently injured knee", () => {
    const outcome = runWith(knee, kneeDefaults, { injury: true, aggravators: ["stairs"], goal: "stairs" })
    expect(outcome.asked).not.toContain("sit_to_stand")
    expect(outcome.modules).toEqual(["understand", "calm_down", "gentle_motion", "thigh_sets", "stairs"])
  })

  it("keeps loaded exercises away from an unsteady knee", () => {
    const outcome = runWith(knee, kneeDefaults, { giving_way: "feels" })
    expect(outcome.modules).not.toContain("chair_squats")
    expect(outcome.messages).toContain("see_pt_catching")
  })
})

// Seeded, so a failure is repeatable.
function makeRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const sets = [
  { content: back, defaults: backDefaults },
  { content: neck, defaults: neckDefaults },
  { content: knee, defaults: kneeDefaults },
]

function randomAnswer(question: QuestionSchema, random: () => number): AnswerValue {
  switch (question.type) {
    case "yes_no":
      return random() < 0.5
    case "pain_scale":
      return Math.floor(random() * 11)
    case "single_choice":
      return question.options[Math.floor(random() * question.options.length)]?.id ?? ""
    case "multi_choice": {
      const chosen = question.options.filter(o => o.exclusive !== true && random() < 0.4).map(o => o.id)
      return chosen.length > 0 ? chosen : question.options.filter(o => o.exclusive === true).map(o => o.id)
    }
  }
}

describe.each(sets)("$content.id: random answers", ({ content, defaults }) => {
  const random = makeRandom(20261223)
  const screeningEnd = content.questions.findIndex(q => q.id === content.screeningEndsAt)
  const outcomes = Array.from({ length: 5000 }, () => run(content, (question) => {
    // Mostly clear safety answers, so that the later questions are covered too.
    const isClear = content.questions.indexOf(question) <= screeningEnd && random() < 0.85
    return isClear ? (defaults[question.id] ?? false) : randomAnswer(question, random)
  }))
  const finished = outcomes.filter(o => o.redFlagId === null)

  it("never finishes with a red flag that applies", () => {
    expect(finished.length).toBeGreaterThan(100)
    for (const { answers } of finished) {
      expect(content.redFlags.filter(f => evaluateCondition(f.when, answers)).map(f => f.id)).toEqual([])
    }
  })

  it("never downgrades an emergency", () => {
    for (const { answers, urgency } of outcomes) {
      const isEmergency = content.redFlags
        .some(f => f.referral.urgency === "emergency" && evaluateCondition(f.when, answers))
      expect(urgency === "emergency").toBe(isEmergency)
    }
  })

  it("always gives a finished assessment an exercise and a check-in", () => {
    for (const { modules, messages } of finished) {
      expect(modules.some(id => content.modules.find(m => m.id === id)?.kind === "exercise")).toBe(true)
      expect(messages).toContain("check_in")
    }
  })

  it("can reach every module and message", () => {
    const modules = new Set(finished.flatMap(o => o.modules))
    const messages = new Set(finished.flatMap(o => o.messages))
    expect(content.modules.map(m => m.id).filter(id => !modules.has(id))).toEqual([])
    expect((content.messages ?? []).map(m => m.id).filter(id => !messages.has(id))).toEqual([])
  })
})

describe.each(sets)("$content.id: copy", ({ content }) => {
  const { redFlags, modules, messages, questions, safetyNet } = content
  const text = JSON.stringify({
    questions: questions.map(q => [q.prompt, q.help, "options" in q ? q.options.map(o => o.label) : []]),
    referrals: redFlags.map(f => f.referral),
    modules: modules.map(m => [m.title, m.body]),
    messages: messages?.map(m => [m.title, m.text]),
    safetyNet,
  })

  it("names no condition and promises no outcome", () => {
    expect(text).not.toMatch(/diagnos|\btreat|\bcure|\bheal(?:s|ed|ing)?\b|will (?:fix|relieve)/i)
    expect(text).not.toMatch(/sciatica|herniat|slipped disc|arthritic|tendinitis|cauda|myelopathy/i)
  })

  it("uses no dashes as punctuation", () => {
    expect(text).not.toMatch(/[\u2013\u2014]/)
  })

  it("gives every exercise an amount and stop rules", () => {
    for (const m of modules) {
      expect(m.body, m.id).toBeDefined()
      if (m.kind === "exercise") {
        expect(m.body?.amount, m.id).toBeDefined()
        expect(m.body?.stopIf, m.id).toBeDefined()
      }
    }
  })
})
