import type { MockAnsweredQuestion } from "@/features/assessment/mock/session"

type MockModule = {
  id: string
  kind: "education" | "exercise"
  title: string
}

const mockModules: MockModule[] = [
  { id: "understand", kind: "education", title: "Understanding your lower back" },
  { id: "stay_active", kind: "education", title: "Staying active day to day" },
  { id: "mobility", kind: "exercise", title: "Gentle lower back mobility" },
  { id: "hip_hinge", kind: "exercise", title: "Bending and lifting with less strain" },
  { id: "sitting", kind: "education", title: "Breaking up long periods of sitting" },
  { id: "endurance", kind: "exercise", title: "Building back endurance" },
]

function includesAny(answer: unknown, ids: string[]): boolean {
  const values = Array.isArray(answer) ? answer : [answer]
  return values.some(v => typeof v === "string" && ids.includes(v))
}

function getMockModules(answers: MockAnsweredQuestion[]): MockModule[] {
  const byQuestion = new Map(answers.map(a => [a.questionId, a.answer]))
  const ids = new Set(["understand", "mobility"])

  const duration = byQuestion.get("duration")
  if (includesAny(duration, ["lt_1w", "1_4w"])) {
    ids.add("stay_active")
  }
  if (includesAny(duration, ["1_3m", "gt_3m"])) {
    ids.add("endurance")
  }

  const aggravators = byQuestion.get("aggravators")
  if (includesAny(aggravators, ["bending", "lifting"])) {
    ids.add("hip_hinge")
  }
  if (includesAny(aggravators, ["sitting"])) {
    ids.add("sitting")
  }
  return mockModules.filter(m => ids.has(m.id))
}

export { getMockModules, type MockModule }
