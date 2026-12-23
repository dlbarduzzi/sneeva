import type { ContentSetSchema } from "#src/content-schema"

// PLACEHOLDER content, written by the dev team, not a physical therapist. Replace it with the PT's
// approved set (a new version) before launch; keep this file so assessments pinned to v1 still load.

const seeDoctorReferral = {
  title: "Please see a doctor first",
  message:
    "Some of your answers are best checked in person before you start any "
    + "exercises. Please book a visit with a doctor in the next few days.",
  urgency: "see_doctor",
} as const

const lowerBackV1 = {
  id: "lower_back",
  regions: ["lower_back"],
  version: 1,
  status: "draft",
  minAppVersion: "1.0.0",
  startQuestionId: "duration",
  questions: [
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
      next: [{ goto: "screening" }],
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
        },
        { id: "fever_weight", label: "Fever, or weight loss you can't explain" },
        { id: "constant_pain", label: "Pain that never eases, even when you rest or change position" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "onset" }],
    },
    {
      id: "onset",
      type: "single_choice",
      prompt: "How did it start?",
      options: [
        { id: "lifting_twisting", label: "While lifting, bending or twisting" },
        { id: "gradual", label: "Slowly, over days or weeks" },
        { id: "not_sure", label: "I'm not sure" },
      ],
      next: [{ goto: "leg_pain" }],
    },
    {
      id: "leg_pain",
      type: "yes_no",
      prompt: "Does the pain spread down either leg?",
      next: [
        { when: { question: "leg_pain", op: "eq", value: true }, goto: "leg_extent" },
        { goto: "aggravators" },
      ],
    },
    {
      id: "leg_extent",
      type: "single_choice",
      prompt: "How far down does it go?",
      options: [
        { id: "above_knee", label: "Above the knee" },
        { id: "below_knee", label: "Below the knee" },
      ],
      next: [{ goto: "leg_weakness" }],
    },
    {
      id: "leg_weakness",
      type: "yes_no",
      prompt: "Is your leg getting weaker, or does your foot catch or drag when you walk?",
      next: [{ goto: "aggravators" }],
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
      next: [
        { when: { question: "aggravators", op: "includes", value: "sitting" }, goto: "sitting_hours" },
        { goto: "intensity" },
      ],
    },
    {
      id: "sitting_hours",
      type: "single_choice",
      prompt: "On a usual day, how long do you sit in total?",
      options: [
        { id: "lt_4h", label: "Less than 4 hours" },
        { id: "4_8h", label: "4 to 8 hours" },
        { id: "gt_8h", label: "More than 8 hours" },
      ],
      next: [{ goto: "intensity" }],
    },
    {
      id: "intensity",
      type: "pain_scale",
      prompt: "How would you rate your pain right now?",
      help: "0 means no pain and 10 means the worst pain you can imagine.",
      next: [{ goto: "daily_impact" }],
    },
    {
      id: "daily_impact",
      type: "single_choice",
      prompt: "How much does it get in the way of your day?",
      options: [
        { id: "little", label: "A little" },
        { id: "some", label: "Some" },
        { id: "a_lot", label: "A lot" },
      ],
      next: [{ goto: "previous_episode" }],
    },
    {
      id: "previous_episode",
      type: "yes_no",
      prompt: "Have you had back pain like this before?",
      next: [{ goto: "goal" }],
    },
    {
      id: "goal",
      type: "single_choice",
      prompt: "What would you most like to get back to?",
      options: [
        { id: "daily_tasks", label: "Everyday tasks at home" },
        { id: "work", label: "Work" },
        { id: "exercise", label: "Exercise or sport" },
        { id: "sleep", label: "Sleeping comfortably" },
      ],
      next: [{ goto: "end" }],
    },
  ],
  redFlags: [
    {
      id: "cauda_equina",
      when: { question: "screening", op: "includes", value: "saddle_bladder" },
      referral: {
        title: "Get medical help now",
        message:
          "Some of your answers can be a sign of a problem that needs urgent care. "
          + "Call 911 or go to the nearest emergency department now.",
        urgency: "emergency",
      },
    },
    {
      id: "systemic",
      when: {
        any: [
          { question: "screening", op: "includes", value: "fever_weight" },
          { question: "screening", op: "includes", value: "constant_pain" },
        ],
      },
      referral: seeDoctorReferral,
    },
    {
      id: "leg_weakness",
      when: { question: "leg_weakness", op: "eq", value: true },
      referral: seeDoctorReferral,
    },
  ],
  modules: [
    { id: "understand", kind: "education", title: "Understanding your lower back" },
    { id: "mobility", kind: "exercise", title: "Gentle lower back mobility" },
    { id: "stay_active", kind: "education", title: "Staying active day to day" },
    { id: "endurance", kind: "exercise", title: "Building back endurance" },
    { id: "leg_pain", kind: "education", title: "When pain spreads down your leg" },
    { id: "hip_hinge", kind: "exercise", title: "Bending and lifting with less strain" },
    { id: "sitting", kind: "education", title: "Breaking up long periods of sitting" },
    { id: "pacing", kind: "education", title: "Pacing your day" },
    { id: "flare_plan", kind: "education", title: "Making a plan for flare-ups" },
  ],
  moduleRules: [
    { modules: ["understand", "mobility"] },
    { when: { question: "duration", op: "in", value: ["lt_1w", "1_4w"] }, modules: ["stay_active"] },
    { when: { question: "duration", op: "in", value: ["1_3m", "gt_3m"] }, modules: ["endurance"] },
    { when: { question: "leg_pain", op: "eq", value: true }, modules: ["leg_pain"] },
    {
      when: {
        any: [
          { question: "aggravators", op: "includes", value: "bending" },
          { question: "aggravators", op: "includes", value: "lifting" },
        ],
      },
      modules: ["hip_hinge"],
    },
    { when: { question: "aggravators", op: "includes", value: "sitting" }, modules: ["sitting"] },
    {
      when: {
        any: [
          { question: "intensity", op: "gte", value: 7 },
          { question: "daily_impact", op: "eq", value: "a_lot" },
        ],
      },
      modules: ["pacing"],
    },
    { when: { question: "previous_episode", op: "eq", value: true }, modules: ["flare_plan"] },
  ],
} satisfies ContentSetSchema

export { lowerBackV1 }
