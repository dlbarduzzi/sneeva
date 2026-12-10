import { describePain } from "@sneeva/validators/assessment"

// TEMPORARY (Assessment plan, Phase 0): mock content for the screen prototype.
// Phase 6 replaces this folder with tRPC data and deletes it. Branching here is
// deliberately simple: an option may name the next question with `goto`.

type MockOption = {
  id: string
  label: string
  goto?: string
  // Multiple choice only: selecting it clears the others, and the reverse.
  exclusive?: boolean
  redFlag?: MockRedFlagId
}

type MockRedFlagId = "cauda_equina" | "systemic"

type MockRedFlag = {
  id: MockRedFlagId
  urgency: "emergency" | "see_doctor"
  title: string
  message: string
}

const mockRedFlags: Record<MockRedFlagId, MockRedFlag> = {
  cauda_equina: {
    id: "cauda_equina",
    urgency: "emergency",
    title: "Get medical help now",
    message:
      "Some of your answers can be a sign of a problem that needs urgent care. "
      + "Call 911 or go to the nearest emergency department now.",
  },
  systemic: {
    id: "systemic",
    urgency: "see_doctor",
    title: "Please see a doctor first",
    message:
      "Some of your answers are best checked in person before you start any "
      + "exercises. Please book a visit with a doctor in the next few days.",
  },
}

type MockSingleChoiceQuestion = {
  id: string
  type: "single_choice"
  prompt: string
  help?: string
  options: MockOption[]
  next?: string
}

type MockMultiChoiceQuestion = {
  id: string
  type: "multi_choice"
  prompt: string
  help?: string
  options: MockOption[]
  next?: string
}

type MockPainScaleQuestion = {
  id: string
  type: "pain_scale"
  prompt: string
  help?: string
  next?: string
}

type MockYesNoQuestion = {
  id: string
  type: "yes_no"
  prompt: string
  help?: string
  next?: string
}

type MockQuestion =
  | MockSingleChoiceQuestion
  | MockMultiChoiceQuestion
  | MockPainScaleQuestion
  | MockYesNoQuestion

type MockAnswer = string | string[] | number | boolean

type MockAssessment = {
  id: string
  startQuestionId: string
  questions: Record<string, MockQuestion>
}

const lowBackQuestions: MockQuestion[] = [
  {
    id: "duration",
    type: "single_choice",
    prompt: "How long have you had this pain?",
    help: "Count from when this bout of pain started.",
    options: [
      { id: "lt_1w", label: "Less than 1 week" },
      { id: "1_4w", label: "1 to 4 weeks" },
      { id: "1_3m", label: "1 to 3 months" },
      { id: "gt_3m", label: "More than 3 months" },
    ],
    next: "screening",
  },
  {
    id: "screening",
    type: "multi_choice",
    prompt: "Do you have any of these?",
    help: "Select all that apply.",
    options: [
      {
        id: "saddle_bladder",
        label: "Numbness around the groin, or new trouble controlling your bladder or bowels",
        redFlag: "cauda_equina",
      },
      {
        id: "fever_weight",
        label: "Fever, or weight loss you can't explain",
        redFlag: "systemic",
      },
      { id: "none", label: "None of these", exclusive: true },
    ],
    next: "aggravators",
  },
  {
    id: "aggravators",
    type: "multi_choice",
    prompt: "What makes it feel worse?",
    help: "Select all that apply.",
    options: [
      { id: "sitting", label: "Sitting" },
      { id: "bending", label: "Bending forward" },
      { id: "standing", label: "Standing or walking" },
      { id: "lifting", label: "Lifting" },
      { id: "coughing", label: "Coughing or sneezing" },
      { id: "none", label: "None of these", exclusive: true },
    ],
    next: "intensity",
  },
  {
    id: "intensity",
    type: "pain_scale",
    prompt: "How would you rate your pain right now?",
    help: "0 means no pain and 10 means the worst pain you can imagine.",
    next: "previous_episode",
  },
  {
    id: "previous_episode",
    type: "yes_no",
    prompt: "Have you had back pain like this before?",
  },
]

const lowBackQuestionsById = Object.fromEntries(lowBackQuestions.map(q => [q.id, q]))

const MOCK_MAX_STEPS = 5

// Stands in for the server round trip so loading states are visible.
const MOCK_SUBMIT_DELAY_MS = 600

function getMockAssessment(id: string): MockAssessment {
  return { id, startQuestionId: "duration", questions: lowBackQuestionsById }
}

function getNextQuestionId(
  question: MockQuestion,
  answer: MockAnswer,
): string | undefined {
  if (question.type !== "single_choice" || typeof answer !== "string") {
    return question.next
  }
  const option = question.options.find(o => o.id === answer)
  return option?.goto ?? question.next
}

function findRedFlag(
  question: MockQuestion,
  answer: MockAnswer,
): MockRedFlag | undefined {
  if (question.type !== "single_choice" && question.type !== "multi_choice") {
    return undefined
  }
  const chosen = Array.isArray(answer) ? answer : [answer]
  const flags = question.options
    .filter(o => chosen.includes(o.id) && o.redFlag !== undefined)
    .map(o => mockRedFlags[o.redFlag as MockRedFlagId])
  return flags.find(f => f.urgency === "emergency") ?? flags[0]
}

function formatAnswer(question: MockQuestion, answer: MockAnswer): string {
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

function getMockRedFlag(id: string): MockRedFlag | undefined {
  return id in mockRedFlags ? mockRedFlags[id as MockRedFlagId] : undefined
}

function toggleMultiChoice(
  question: MockMultiChoiceQuestion,
  current: string[],
  optionId: string,
): string[] {
  if (current.includes(optionId)) {
    return current.filter(id => id !== optionId)
  }
  const option = question.options.find(o => o.id === optionId)
  if (option?.exclusive === true) {
    return [optionId]
  }
  const exclusiveIds = new Set(
    question.options.filter(o => o.exclusive === true).map(o => o.id),
  )
  return [...current.filter(id => !exclusiveIds.has(id)), optionId]
}

export {
  findRedFlag,
  formatAnswer,
  getMockAssessment,
  getMockRedFlag,
  getNextQuestionId,
  MOCK_MAX_STEPS,
  MOCK_SUBMIT_DELAY_MS,
  type MockAnswer,
  type MockAssessment,
  type MockMultiChoiceQuestion,
  type MockOption,
  type MockQuestion,
  type MockRedFlag,
  toggleMultiChoice,
}
