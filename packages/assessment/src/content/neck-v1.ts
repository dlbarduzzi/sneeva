import type { ContentSetSchema } from "#src/content-schema"

import { all, any, atLeast, has, is, isOneOf, not } from "#src/conditions"

// DRAFT: written from public guidance. Sources and open clinical questions are in
// docs/assessment-content.md. Needs PT and legal approval before `approved`.

const emergency = {
  title: "Get medical help now",
  message:
    "Some of your answers can be a sign of a problem that needs emergency care. "
    + "Call 911 now. Keep your head and neck still and comfortable, and don't drive yourself.",
  urgency: "emergency",
} as const

const sameDay = {
  title: "Get checked today",
  message:
    "Some of your answers should be checked in person today, before you try any exercises. "
    + "Call your doctor for a same-day visit or go to an urgent care clinic. If you can't be seen today, go to an emergency department.",
  urgency: "same_day",
} as const

const seeDoctor = {
  title: "Please see a doctor first",
  message:
    "Some of your answers are best checked in person before you start any exercises. "
    + "Book a visit with a doctor in the next few days, and tell them what you told us here.",
  urgency: "see_doctor",
} as const

const armSymptoms = isOneOf("arm_symptoms", "upper_arm", "below_elbow")
const longLasting = isOneOf("duration", "3_12m", "gt_12m")
const notImproving = any(
  is("trend", "worse"),
  all(isOneOf("duration", "6_12w", "3_12m", "gt_12m"), not(is("trend", "better"))),
)
const recentStrain = is("injury", "minor")

const stopRules = [
  "Your pain gets clearly worse and stays worse for more than an hour",
  "Pain, tingling or numbness moves further down your arm",
  "You feel dizzy, faint or sick, or your vision changes",
]

const neckV1 = {
  id: "neck",
  regions: ["neck"],
  version: 1,
  status: "draft",
  minAppVersion: "1.0.0",
  startQuestionId: "emergency_signs",
  screeningEndsAt: "general_signs",
  questions: [
    {
      id: "emergency_signs",
      type: "multi_choice",
      prompt: "Have you had any of these in the last few days?",
      help: "Include anything that came and went. Select all that apply.",
      options: [
        { id: "stroke", label: "A drooping face, slurred speech, or sudden weakness or numbness on one side" },
        { id: "vision", label: "Double vision or sudden loss of vision" },
        { id: "balance", label: "Fainting, sudden severe dizziness or sudden trouble walking" },
        { id: "sudden_pain", label: "Sudden, severe or tearing head or neck pain, unlike any before" },
        { id: "chest", label: "Chest pain or pressure, or trouble breathing" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "infection_signs" }],
    },
    {
      id: "infection_signs",
      type: "multi_choice",
      prompt: "Do you have any of these with your neck pain?",
      help: "Select all that apply.",
      options: [
        { id: "fever", label: "Fever or chills" },
        { id: "chin_to_chest", label: "A neck so stiff I can't bring my chin toward my chest" },
        { id: "light_confusion", label: "Light hurts my eyes, or I feel confused or very drowsy" },
        { id: "swallowing", label: "New trouble swallowing, or a new lump in my neck" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "injury" }],
    },
    {
      id: "injury",
      type: "single_choice",
      prompt: "Has your head or neck been injured in the last 4 weeks?",
      options: [
        { id: "none", label: "No" },
        { id: "minor", label: "Yes, a minor one, such as a jolt, slip or small bump" },
        { id: "major", label: "Yes, a serious one, such as a car or bike crash, a dive, or a fall down 5 or more stairs" },
      ],
      next: [
        { when: is("injury", "minor"), goto: "injury_signs" },
        { goto: "coordination" },
      ],
    },
    {
      id: "injury_signs",
      type: "multi_choice",
      prompt: "Since the injury, have you noticed any of these?",
      help: "Don't test your neck to answer this. Select all that apply.",
      options: [
        { id: "midline", label: "Pain right on the bones in the middle of my neck" },
        { id: "cannot_turn", label: "I can't turn my head halfway to each side" },
        { id: "tingling", label: "Tingling, numbness or weakness in my arms or legs" },
        { id: "head_injury", label: "Vomiting, confusion or a headache that's getting worse" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "coordination" }],
    },
    {
      id: "coordination",
      type: "multi_choice",
      prompt: "Have you noticed any of these lately, even if they came on slowly?",
      help: "Select all that apply.",
      options: [
        { id: "hands", label: "Clumsy hands, such as dropping things or trouble with buttons" },
        { id: "walking", label: "Unsteady walking, or legs that feel heavy or stiff" },
        { id: "shocks", label: "Electric shock feelings when I bend my neck" },
        { id: "bladder", label: "New trouble controlling my bladder or bowels" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "arm_symptoms" }],
    },
    {
      id: "arm_symptoms",
      type: "single_choice",
      prompt: "Does pain, tingling or numbness travel into your arms?",
      help: "Choose the furthest point it has reached in the last week.",
      options: [
        { id: "none", label: "No, it stays in my neck" },
        { id: "shoulder", label: "To the top of my shoulder or shoulder blade" },
        { id: "upper_arm", label: "Into one upper arm" },
        { id: "below_elbow", label: "Below the elbow in one arm" },
        { id: "both", label: "Into both arms" },
      ],
      next: [
        { when: armSymptoms, goto: "arm_weakness" },
        { goto: "age" },
      ],
    },
    {
      id: "arm_weakness",
      type: "single_choice",
      prompt: "Does that arm or hand feel weak?",
      help: "Think about gripping, lifting a cup or raising your arm.",
      options: [
        { id: "none", label: "No" },
        { id: "mild", label: "A little, and it isn't getting worse" },
        { id: "worsening", label: "Yes, and it's getting worse or I can't do some things" },
      ],
      next: [{ goto: "age" }],
    },
    {
      id: "age",
      type: "single_choice",
      prompt: "How old are you?",
      options: [
        { id: "under_18", label: "Under 18" },
        { id: "18_49", label: "18 to 49" },
        { id: "50_64", label: "50 to 64" },
        { id: "65_plus", label: "65 or older" },
      ],
      next: [{ goto: "headache" }],
    },
    {
      id: "headache",
      type: "single_choice",
      prompt: "Do you get headaches with your neck pain?",
      options: [
        { id: "none", label: "No" },
        { id: "usual", label: "Yes, like headaches I've had before" },
        { id: "new", label: "Yes, a new kind of headache for me" },
        { id: "temple", label: "Yes, with a sore scalp or temples, or jaw pain when I chew" },
      ],
      next: [{ goto: "health_history" }],
    },
    {
      id: "health_history",
      type: "multi_choice",
      prompt: "Do any of these apply to you?",
      help: "Select all that apply.",
      options: [
        { id: "cancer", label: "I have or have had cancer" },
        { id: "bones", label: "Osteoporosis, or a bone that broke easily" },
        { id: "steroids", label: "I've taken steroid pills for 3 months or more" },
        { id: "joints", label: "Rheumatoid arthritis, Down syndrome or a condition that makes joints loose" },
        { id: "immune", label: "A weak immune system, a recent serious infection, or injected drug use" },
        { id: "surgery", label: "Neck surgery at any time, or a neck injection in the last 3 months" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "general_signs" }],
    },
    {
      id: "general_signs",
      type: "multi_choice",
      prompt: "Have you noticed any of these lately?",
      help: "Select all that apply.",
      options: [
        { id: "weight_loss", label: "Losing weight without trying" },
        { id: "night_sweats", label: "Night sweats or unusual tiredness" },
        { id: "night_pain", label: "Pain that wakes me and doesn't ease in any position" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "duration" }],
    },
    {
      id: "duration",
      type: "single_choice",
      prompt: "How long have you had this pain?",
      help: "Count from when this bout of pain started.",
      options: [
        { id: "lt_2w", label: "Less than 2 weeks" },
        { id: "2_6w", label: "2 to 6 weeks" },
        { id: "6_12w", label: "6 to 12 weeks" },
        { id: "3_12m", label: "3 to 12 months" },
        { id: "gt_12m", label: "More than a year" },
      ],
      next: [{ goto: "trend" }],
    },
    {
      id: "trend",
      type: "single_choice",
      prompt: "How has it changed over the last week?",
      options: [
        { id: "better", label: "It's getting better" },
        { id: "same", label: "It's about the same, or comes and goes" },
        { id: "worse", label: "It's slowly getting worse" },
        { id: "much_worse", label: "It's getting worse quickly" },
      ],
      next: [{ goto: "aggravators" }],
    },
    {
      id: "aggravators",
      type: "multi_choice",
      prompt: "What makes it feel worse?",
      help: "Select all that apply.",
      options: [
        { id: "screens", label: "Using a computer or phone" },
        { id: "turning", label: "Turning my head, such as when driving" },
        { id: "looking_up", label: "Looking up" },
        { id: "looking_down", label: "Looking down, such as when reading" },
        { id: "carrying", label: "Lifting or carrying" },
        { id: "sleeping", label: "Lying in bed" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [
        { when: has("aggravators", "screens", "looking_down"), goto: "screen_hours" },
        { goto: "easers" },
      ],
    },
    {
      id: "screen_hours",
      type: "single_choice",
      prompt: "On a usual day, how long do you look at a screen or read?",
      options: [
        { id: "lt_3h", label: "Less than 3 hours" },
        { id: "3_6h", label: "3 to 6 hours" },
        { id: "gt_6h", label: "More than 6 hours" },
      ],
      next: [{ goto: "easers" }],
    },
    {
      id: "easers",
      type: "multi_choice",
      prompt: "What makes it feel better?",
      help: "Select all that apply.",
      options: [
        { id: "moving", label: "Moving my neck gently" },
        { id: "changing", label: "Changing position" },
        { id: "lying", label: "Lying down" },
        { id: "heat", label: "Heat" },
        { id: "arm_up", label: "Resting my hand on top of my head" },
        { id: "nothing", label: "Nothing helps", exclusive: true },
      ],
      next: [{ goto: "pain_now" }],
    },
    {
      id: "pain_now",
      type: "pain_scale",
      prompt: "How would you rate your pain right now?",
      help: "0 means no pain and 10 means the worst pain you can imagine.",
      next: [{ goto: "pain_worst" }],
    },
    {
      id: "pain_worst",
      type: "pain_scale",
      prompt: "How bad was it at its worst this week?",
      next: [{ goto: "daily_impact" }],
    },
    {
      id: "daily_impact",
      type: "single_choice",
      prompt: "How much does it get in the way of your day?",
      options: [
        { id: "little", label: "A little. I do everything I normally do" },
        { id: "some", label: "Some. I've had to change how I do things" },
        { id: "a_lot", label: "A lot. I've stopped doing things I need to do" },
      ],
      next: [{ goto: "movement_worry" }],
    },
    {
      id: "movement_worry",
      type: "yes_no",
      prompt: "Are you avoiding moving your neck because you're worried about hurting it?",
      next: [{ goto: "stress_sleep" }],
    },
    {
      id: "stress_sleep",
      type: "multi_choice",
      prompt: "How have the last two weeks been?",
      help: "Stress and sleep can change how strongly you feel pain. Select all that apply.",
      options: [
        { id: "poor_sleep", label: "I've been sleeping badly" },
        { id: "stress", label: "I've been under a lot of stress" },
        { id: "fine", label: "Both have been fine", exclusive: true },
      ],
      next: [{ goto: "previous_episode" }],
    },
    {
      id: "previous_episode",
      type: "yes_no",
      prompt: "Have you had neck pain like this before?",
      // No movement check while pain is severe or after a recent injury.
      next: [
        { when: any(atLeast("pain_now", 8), recentStrain), goto: "goal" },
        { goto: "turn_head" },
      ],
    },
    {
      id: "turn_head",
      type: "single_choice",
      prompt: "Sit tall and slowly turn your head to each side. What do you notice?",
      help: "Go only as far as is comfortable, up to 3 times each way. Stop if you feel dizzy.",
      options: [
        { id: "easy", label: "It moves easily both ways" },
        { id: "one_side", label: "One side is stiffer or more sore" },
        { id: "both_sides", label: "Both sides are stiff or sore" },
        { id: "arm", label: "It sends pain or tingling into my arm" },
        { id: "dizzy", label: "I felt dizzy, or my vision changed" },
        { id: "skipped", label: "I didn't try, or I stopped" },
      ],
      next: [{ goto: "goal" }],
    },
    {
      id: "goal",
      type: "single_choice",
      prompt: "What would you most like to get back to?",
      options: [
        { id: "work", label: "Working comfortably at a desk" },
        { id: "driving", label: "Driving and turning my head easily" },
        { id: "exercise", label: "Exercise or sport" },
        { id: "sleep", label: "Sleeping comfortably" },
        { id: "daily_tasks", label: "Everyday tasks at home" },
      ],
      next: [{ goto: "end" }],
    },
  ],
  redFlags: [
    {
      id: "stroke_or_cardiac",
      when: has("emergency_signs", "stroke", "vision", "balance", "sudden_pain", "chest"),
      referral: emergency,
    },
    {
      id: "meningitis",
      when: any(
        has("infection_signs", "light_confusion"),
        all(has("infection_signs", "fever"), has("infection_signs", "chin_to_chest")),
      ),
      referral: emergency,
    },
    { id: "major_injury", when: is("injury", "major"), referral: emergency },
    {
      id: "injury_signs",
      when: has("injury_signs", "midline", "cannot_turn", "tingling", "head_injury"),
      referral: emergency,
    },
    { id: "bladder", when: has("coordination", "bladder"), referral: emergency },
    { id: "infection", when: has("infection_signs", "fever", "chin_to_chest"), referral: sameDay },
    { id: "injury_over_65", when: all(recentStrain, is("age", "65_plus")), referral: sameDay },
    {
      id: "injury_fragile",
      when: all(recentStrain, has("health_history", "bones", "steroids", "joints", "surgery")),
      referral: sameDay,
    },
    { id: "spinal_cord", when: has("coordination", "hands", "walking", "shocks"), referral: sameDay },
    { id: "both_arms", when: is("arm_symptoms", "both"), referral: sameDay },
    { id: "arm_weakness_worsening", when: is("arm_weakness", "worsening"), referral: sameDay },
    {
      id: "temporal_headache",
      when: any(
        is("headache", "temple"),
        all(is("headache", "new"), isOneOf("age", "50_64", "65_plus")),
      ),
      referral: sameDay,
    },
    { id: "worsening_fast", when: is("trend", "much_worse"), referral: sameDay },
    { id: "dizzy_on_turning", when: is("turn_head", "dizzy"), referral: sameDay },
    { id: "severe_unrelieved", when: all(atLeast("pain_now", 9), has("easers", "nothing")), referral: sameDay },
    {
      id: "under_18",
      when: is("age", "under_18"),
      referral: {
        title: "This check is for adults",
        message:
          "Neck pain in children and teenagers needs a different kind of check. "
          + "Ask a parent or guardian to book a visit with a doctor.",
        urgency: "see_doctor",
      },
    },
    { id: "swallowing", when: has("infection_signs", "swallowing"), referral: seeDoctor },
    { id: "arm_weakness_mild", when: is("arm_weakness", "mild"), referral: seeDoctor },
    { id: "new_headache", when: is("headache", "new"), referral: seeDoctor },
    {
      id: "health_history",
      when: has("health_history", "cancer", "bones", "steroids", "joints", "immune", "surgery"),
      referral: seeDoctor,
    },
    {
      id: "general_signs",
      when: has("general_signs", "weight_loss", "night_sweats", "night_pain"),
      referral: seeDoctor,
    },
  ],
  modules: [
    {
      id: "understand",
      kind: "education",
      title: "Understanding your neck",
      body: {
        intro: "Necks are strong and made to move. Neck pain is common, and it often isn't a sign of lasting damage.",
        steps: [
          "Pain can be strong even when nothing new is being harmed.",
          "Gentle movement through the day usually suits a sore neck better than holding it still.",
          "Mild discomfort while you move is usually fine if it settles soon afterward.",
          "Don't drive while you can't turn your head well enough to see around you.",
        ],
      },
    },
    {
      id: "gentle_turns",
      kind: "exercise",
      title: "Gentle neck turns",
      body: {
        intro: "Small, regular movements help a stiff neck feel easier.",
        steps: [
          "Sit tall with your shoulders relaxed.",
          "Slowly turn your head to one side until you feel a light stretch. Pause, then go to the other side.",
          "Tip your ear toward one shoulder, then the other, without lifting the shoulder.",
          "Keep every movement slow. Skip any direction that sends pain into your arm.",
        ],
        amount: "5 times each way, 3 to 4 times a day.",
        videos: [{ title: "Head turn" }, { title: "Ear toward shoulder" }],
        stopIf: stopRules,
      },
    },
    {
      id: "chin_nods",
      kind: "exercise",
      title: "Chin nods",
      body: {
        intro: "This light exercise works the small muscles at the front of your neck.",
        steps: [
          "Lie on your back with a small pillow under your head.",
          "Nod your chin gently, as if saying a small yes. Keep your head on the pillow.",
          "Hold for 5 seconds while you breathe normally, then relax.",
          "It should feel easy. Use less effort if your throat or jaw tightens.",
        ],
        amount: "10 times, once or twice a day.",
        videos: [{ title: "Chin nod" }],
        stopIf: stopRules,
      },
    },
    {
      id: "shoulder_blades",
      kind: "exercise",
      title: "Shoulder blade squeezes",
      body: {
        intro: "Your upper back and shoulders share the work of holding your head up.",
        steps: [
          "Sit or stand tall with your arms by your sides.",
          "Draw your shoulder blades back and slightly down, without shrugging.",
          "Hold for 5 seconds, then relax fully.",
        ],
        amount: "10 times, 2 to 3 times a day.",
        videos: [{ title: "Shoulder blade squeeze" }],
        stopIf: stopRules,
      },
    },
    {
      id: "strength",
      kind: "exercise",
      title: "Building neck and shoulder strength",
      body: {
        intro: "Steady strength work helps your neck handle long days better over time.",
        steps: [
          "Row: loop a light band around something solid and pull your elbows back past your ribs.",
          "Wall push-up: stand at arm's length from a wall, lower your chest toward it and push away.",
          "Press into your hand: put your palm on your forehead and press gently for 5 seconds without moving. Repeat on each side.",
          "When 12 of each feels easy, use a stronger band or add a third set.",
        ],
        amount: "2 sets of 8 to 12 of each, 3 days a week.",
        videos: [{ title: "Row" }, { title: "Wall push-up" }, { title: "Press into your hand" }],
        stopIf: stopRules,
      },
    },
    {
      id: "after_strain",
      kind: "education",
      title: "The first weeks after a strain",
      body: {
        intro: "Soreness and stiffness after a jolt often build over a day or two. Staying gently active usually suits it best.",
        steps: [
          "Carry on with normal light activities as far as is comfortable.",
          "Avoid wearing a neck collar unless a professional told you to.",
          "Move your neck a little every hour or so within a comfortable range.",
          "Hold off on heavy lifting and contact sports for now.",
        ],
      },
    },
    {
      id: "screen_setup",
      kind: "education",
      title: "Setting up your screen and phone",
      body: {
        intro: "No posture is perfect. The goal is to be comfortable and to change position often.",
        steps: [
          "Raise your screen so the top is near eye level, about an arm's length away.",
          "Rest your forearms on the desk or armrests.",
          "Bring your phone up toward your face instead of dropping your head.",
          "Look away and move your neck and shoulders every 20 to 30 minutes.",
        ],
      },
    },
    {
      id: "arm_care",
      kind: "education",
      title: "When pain spreads into your arm",
      body: {
        intro: "Pain that travels from the neck into the arm is common. Where it goes tells you how a position is suiting you.",
        steps: [
          "Find positions that ease your arm. Some people like resting a hand on top of the head.",
          "Support your arm on a pillow when you sit or lie down.",
          "Avoid looking up for long periods, and avoid heavy bags on that side.",
          "If tingling moves further down your arm, stop what you're doing and change position.",
        ],
      },
    },
    {
      id: "headache_care",
      kind: "education",
      title: "Headaches that come with neck pain",
      body: {
        intro: "Neck tension and headaches often show up together.",
        steps: [
          "Note when headaches start and what you were doing in the hours before.",
          "Take a short movement break as soon as your neck begins to tighten.",
          "Drink water and eat regularly, since skipped meals can add to headaches.",
          "Rest your eyes from screens before bed.",
        ],
      },
    },
    {
      id: "moving_safely",
      kind: "education",
      title: "Moving again when you're worried",
      body: {
        intro: "It makes sense to protect a sore neck. Holding it still for too long can make it more sensitive.",
        steps: [
          "Pick one movement you've been avoiding, such as looking over your shoulder.",
          "Do a smaller version of it a few times a day.",
          "Let your shoulders drop and breathe out as you move.",
          "Go a little further every few days.",
        ],
      },
    },
    {
      id: "pacing",
      kind: "education",
      title: "Pacing your day",
      body: {
        intro: "Doing a steady amount each day works better than doing a lot on good days and nothing on bad days.",
        steps: [
          "Break desk work and chores into shorter parts with a break between them.",
          "Split heavy bags into two lighter ones.",
          "Stop while you still feel all right, before the pain builds.",
          "Keep doing some of what matters to you, even in a smaller amount.",
        ],
      },
    },
    {
      id: "sleep_stress",
      kind: "education",
      title: "Sleep, stress and pain",
      body: {
        intro: "Poor sleep and stress can turn up the volume on pain. Small changes here can count as much as exercise.",
        steps: [
          "Sleep on your side or back, with a pillow that keeps your head level with your body.",
          "Try to avoid sleeping on your front, which keeps your neck turned.",
          "Spend 5 minutes breathing slowly before bed, with a longer breath out than in.",
          "Go to bed and get up at about the same time each day.",
        ],
      },
    },
    {
      id: "flare_plan",
      kind: "education",
      title: "Making a plan for flare-ups",
      body: {
        intro: "Flare-ups are common and usually pass. A plan makes them easier to handle.",
        steps: [
          "Write down the two or three things that helped most this time.",
          "For the first day or two, do less but keep moving gently.",
          "Go back to your usual activities step by step over the next week.",
          "Keep up one or two exercises when you feel well.",
        ],
      },
    },
  ],
  moduleRules: [
    { modules: ["understand"] },
    { when: not(is("turn_head", "arm")), modules: ["gentle_turns"] },
    { when: recentStrain, modules: ["after_strain"] },
    { when: not(any(recentStrain, atLeast("pain_now", 7))), modules: ["chin_nods"] },
    { modules: ["shoulder_blades"] },
    { when: all(longLasting, not(atLeast("pain_now", 7)), not(armSymptoms)), modules: ["strength"] },
    {
      when: any(is("goal", "work"), has("aggravators", "screens", "looking_down")),
      modules: ["screen_setup"],
    },
    { when: any(armSymptoms, is("turn_head", "arm")), modules: ["arm_care"] },
    { when: is("headache", "usual"), modules: ["headache_care"] },
    { when: is("movement_worry", true), modules: ["moving_safely"] },
    {
      when: any(is("daily_impact", "a_lot"), atLeast("pain_worst", 7), has("aggravators", "carrying")),
      modules: ["pacing"],
    },
    {
      when: any(is("goal", "sleep"), has("aggravators", "sleeping"), has("stress_sleep", "poor_sleep", "stress")),
      modules: ["sleep_stress"],
    },
    { when: any(is("previous_episode", true), longLasting), modules: ["flare_plan"] },
  ],
  messages: [
    {
      id: "see_pt_arm",
      kind: "follow_up",
      when: any(is("arm_symptoms", "below_elbow"), is("turn_head", "arm")),
      title: "Book a visit for your arm symptoms",
      text: "Pain or tingling that travels down your arm is worth having checked in person. Book a doctor or physical therapist in the next week or two. You can start the gentle modules meanwhile.",
    },
    {
      id: "see_pt_strain",
      kind: "follow_up",
      when: recentStrain,
      title: "Have your neck checked if it isn't settling",
      text: "If your neck isn't clearly better two weeks after the injury, book a visit with a doctor or physical therapist.",
    },
    {
      id: "see_pt_not_improving",
      kind: "follow_up",
      when: notImproving,
      title: "Plan a visit with a professional",
      text: "Your pain has lasted a while or is slowly getting worse. A doctor or physical therapist can examine you and adjust your plan. Book a visit in the next couple of weeks.",
    },
    {
      id: "see_pt_impact",
      kind: "follow_up",
      when: all(is("daily_impact", "a_lot"), not(notImproving)),
      title: "Get some hands-on support",
      text: "Your neck is stopping you from doing things you need to do. An in-person visit with a doctor or physical therapist can help alongside these modules.",
    },
    {
      id: "stiff_turning",
      kind: "insight",
      when: isOneOf("turn_head", "one_side", "both_sides"),
      title: "Your neck feels stiff when you turn",
      text: "We've picked slow, regular movements. A little and often suits this better than one long stretch.",
    },
    {
      id: "screen_load",
      kind: "insight",
      when: isOneOf("screen_hours", "3_6h", "gt_6h"),
      title: "Your screen time adds up",
      text: "Long spells in one position seem to bother your neck. Short breaks may matter more than the exercises.",
    },
    {
      id: "likes_movement",
      kind: "insight",
      when: has("easers", "moving", "changing"),
      title: "Moving helps you",
      text: "You feel better when you move or change position. Build that into your day before your neck gets sore.",
    },
    {
      id: "check_in",
      kind: "insight",
      title: "Check in again in two weeks",
      text: "Take this assessment again then, or sooner if something changes. If you aren't improving after a few weeks, see a doctor or physical therapist.",
    },
  ],
  safetyNet: {
    emergency: [
      "A drooping face, slurred speech, or sudden weakness or numbness",
      "Sudden, severe head or neck pain, fainting or sudden vision changes",
      "Fever with a very stiff neck, confusion or light hurting your eyes",
      "Chest pain or trouble breathing",
      "New trouble controlling your bladder or bowels",
    ],
    sameDay: [
      "Clumsy hands, unsteady walking or symptoms in both arms",
      "Weakness in an arm or hand that is new or getting worse",
      "A new headache with a sore scalp or jaw pain",
      "Pain that gets worse quickly, or that nothing eases",
    ],
  },
} satisfies ContentSetSchema

export { neckV1 }
