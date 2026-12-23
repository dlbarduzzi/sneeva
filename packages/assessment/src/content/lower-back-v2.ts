import type { ContentSetSchema } from "#src/content-schema"

import { all, any, atLeast, has, is, isOneOf, not } from "#src/conditions"

// DRAFT: written from the PT's sample evaluation and public guidance. Sources and open clinical
// questions are in docs/assessment-content.md. Needs PT and legal approval before `approved`.

const emergency = {
  title: "Get medical help now",
  message:
    "Some of your answers can be a sign of a problem that needs emergency care. "
    + "Call 911 or go to the nearest emergency department now. Don't wait to see if it passes, and don't drive yourself.",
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

const leansBackBetter = is("lean_back", "better")
const bendsBetter = all(is("bend_forward", "better"), not(leansBackBetter))
const legPain = isOneOf("leg_symptoms", "thigh", "below_knee")
const longLasting = isOneOf("duration", "3_12m", "gt_12m")
const notImproving = any(
  is("trend", "worse"),
  all(isOneOf("duration", "6_12w", "3_12m", "gt_12m"), not(is("trend", "better"))),
)

const stopRules = [
  "Your pain gets clearly worse and stays worse for more than an hour",
  "Pain, tingling or numbness moves further down your leg",
  "You feel new weakness, numbness or dizziness",
]

const lowerBackV2 = {
  id: "lower_back",
  regions: ["lower_back"],
  version: 2,
  status: "draft",
  minAppVersion: "1.0.0",
  startQuestionId: "bladder_bowel",
  screeningEndsAt: "general_signs",
  questions: [
    {
      id: "bladder_bowel",
      type: "yes_no",
      prompt: "Have you noticed any new change in your bladder, bowels or sexual function?",
      help: "For example: trouble starting to pee, not feeling when your bladder is full, leaking, losing control of your bowels, or new loss of feeling during sex.",
      next: [{ goto: "saddle_numbness" }],
    },
    {
      id: "saddle_numbness",
      type: "yes_no",
      prompt: "Do you have numbness or tingling around your genitals, buttocks or inner thighs?",
      help: "This is the area that would touch a saddle. It may feel different when you wipe.",
      next: [{ goto: "leg_weakness" }],
    },
    {
      id: "leg_weakness",
      type: "single_choice",
      prompt: "Do your legs feel weak?",
      help: "Think about climbing stairs, standing up from a chair, or lifting your foot when you walk.",
      options: [
        { id: "none", label: "No" },
        { id: "mild", label: "One leg feels a little weak, and it isn't getting worse" },
        { id: "worsening", label: "It's getting worse, or my foot drags when I walk" },
        { id: "both", label: "Both legs feel weak" },
      ],
      next: [{ goto: "leg_symptoms" }],
    },
    {
      id: "leg_symptoms",
      type: "single_choice",
      prompt: "Does pain, tingling or numbness travel into your legs?",
      help: "Choose the furthest point it has reached in the last week.",
      options: [
        { id: "none", label: "No, it stays in my back" },
        { id: "buttock", label: "Into one or both buttocks" },
        { id: "thigh", label: "Into one thigh, above the knee" },
        { id: "below_knee", label: "Below the knee in one leg" },
        { id: "both", label: "Down both legs" },
      ],
      next: [{ goto: "urgent_signs" }],
    },
    {
      id: "urgent_signs",
      type: "multi_choice",
      prompt: "Do you have any of these along with your back pain?",
      help: "Select all that apply.",
      options: [
        { id: "chest", label: "Chest pain or trouble breathing" },
        { id: "tearing", label: "Sudden, severe pain in my back or belly, or feeling faint" },
        { id: "fever", label: "Fever, chills or feeling very unwell" },
        { id: "urine", label: "Pain when I pee, or blood in my urine" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "age" }],
    },
    {
      id: "age",
      type: "single_choice",
      prompt: "How old are you?",
      options: [
        { id: "under_18", label: "Under 18" },
        { id: "18_44", label: "18 to 44" },
        { id: "45_64", label: "45 to 64" },
        { id: "65_plus", label: "65 or older" },
      ],
      next: [{ goto: "injury" }],
    },
    {
      id: "injury",
      type: "single_choice",
      prompt: "Has your back been injured in the last 4 weeks?",
      options: [
        { id: "none", label: "No" },
        { id: "minor", label: "Yes, a minor one, such as a slip or small fall" },
        { id: "major", label: "Yes, a serious one, such as a car crash or a fall from a height" },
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
        { id: "immune", label: "A weak immune system, a recent serious infection, or injected drug use" },
        { id: "surgery", label: "Back surgery or a back injection in the last 3 months" },
        { id: "pregnant", label: "I'm pregnant, or gave birth in the last 3 months" },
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
        { id: "lump", label: "A new lump, or a change in the shape of my back" },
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
      next: [{ goto: "onset" }],
    },
    {
      id: "onset",
      type: "single_choice",
      prompt: "How did it start?",
      options: [
        { id: "lifting", label: "While lifting, bending or twisting" },
        { id: "after_activity", label: "After more activity than usual" },
        { id: "gradual", label: "Slowly, with no clear cause" },
        { id: "injury", label: "After a fall or hit" },
        { id: "not_sure", label: "I'm not sure" },
      ],
      next: [{ goto: "aggravators" }],
    },
    {
      id: "aggravators",
      type: "multi_choice",
      prompt: "What makes it feel worse?",
      help: "Select all that apply.",
      options: [
        { id: "sitting", label: "Sitting" },
        { id: "bending", label: "Bending forward, such as putting on shoes" },
        { id: "lifting", label: "Lifting" },
        { id: "standing", label: "Standing still" },
        { id: "walking", label: "Walking" },
        { id: "leaning_back", label: "Leaning back" },
        { id: "getting_up", label: "Getting up from a chair or bed" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [
        { when: has("aggravators", "bending"), goto: "cough" },
        { when: has("aggravators", "sitting"), goto: "sitting_tolerance" },
        { goto: "easers" },
      ],
    },
    {
      id: "cough",
      type: "yes_no",
      prompt: "Does it hurt more when you cough, sneeze or strain on the toilet?",
      next: [
        { when: has("aggravators", "sitting"), goto: "sitting_tolerance" },
        { goto: "easers" },
      ],
    },
    {
      id: "sitting_tolerance",
      type: "single_choice",
      prompt: "How long can you sit before it bothers you?",
      options: [
        { id: "lt_15", label: "Less than 15 minutes" },
        { id: "15_30", label: "15 to 30 minutes" },
        { id: "30_60", label: "30 to 60 minutes" },
        { id: "gt_60", label: "More than an hour" },
      ],
      next: [{ goto: "easers" }],
    },
    {
      id: "easers",
      type: "multi_choice",
      prompt: "What makes it feel better?",
      help: "Select all that apply.",
      options: [
        { id: "walking", label: "Walking or moving around" },
        { id: "standing", label: "Standing up" },
        { id: "sitting", label: "Sitting down" },
        { id: "lying", label: "Lying down" },
        { id: "heat", label: "Heat" },
        { id: "nothing", label: "Nothing helps", exclusive: true },
      ],
      next: [{ goto: "morning_stiffness" }],
    },
    {
      id: "morning_stiffness",
      type: "single_choice",
      prompt: "How stiff is your back when you wake up?",
      options: [
        { id: "none", label: "Not stiff" },
        { id: "short", label: "Stiff for less than 30 minutes" },
        { id: "long", label: "Stiff for more than 30 minutes" },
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
      prompt: "Are you avoiding movement or exercise because you're worried about hurting your back?",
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
      prompt: "Have you had back pain like this before?",
      // No movement checks while pain is severe.
      next: [{ when: atLeast("pain_now", 8), goto: "goal" }, { goto: "lean_back" }],
    },
    {
      id: "lean_back",
      type: "single_choice",
      prompt: "Stand up, put your hands on your hips and gently lean back. How does it feel?",
      help: "Hold on to something steady if you need to. Go only as far as is comfortable, up to 5 times. Skip this if you feel unsteady.",
      options: [
        { id: "better", label: "Better, or it eased as I went" },
        { id: "same", label: "No real change" },
        { id: "worse", label: "Worse in my back" },
        { id: "leg", label: "It moved down my leg" },
        { id: "skipped", label: "I didn't try, or I stopped" },
      ],
      next: [{ goto: "bend_forward" }],
    },
    {
      id: "bend_forward",
      type: "single_choice",
      prompt: "Now slowly bend forward and slide your hands down your legs. How does it feel?",
      help: "Go only as far as is comfortable, up to 5 times. Skip this if you feel unsteady.",
      options: [
        { id: "better", label: "Better, or it eased as I went" },
        { id: "same", label: "No real change" },
        { id: "worse", label: "Worse in my back" },
        { id: "leg", label: "It moved down my leg" },
        { id: "skipped", label: "I didn't try, or I stopped" },
      ],
      next: [{ goto: "goal" }],
    },
    {
      id: "goal",
      type: "single_choice",
      prompt: "What would you most like to get back to?",
      options: [
        { id: "sitting", label: "Sitting comfortably, at work or in the car" },
        { id: "lifting", label: "Lifting and carrying" },
        { id: "exercise", label: "Exercise or sport" },
        { id: "sleep", label: "Sleeping comfortably" },
        { id: "daily_tasks", label: "Everyday tasks at home" },
      ],
      next: [{ goto: "end" }],
    },
  ],
  redFlags: [
    { id: "bladder_bowel", when: is("bladder_bowel", true), referral: emergency },
    { id: "saddle_numbness", when: is("saddle_numbness", true), referral: emergency },
    { id: "leg_weakness_severe", when: isOneOf("leg_weakness", "worsening", "both"), referral: emergency },
    { id: "both_legs", when: is("leg_symptoms", "both"), referral: emergency },
    { id: "chest_or_vascular", when: has("urgent_signs", "chest", "tearing"), referral: emergency },
    { id: "major_injury", when: is("injury", "major"), referral: emergency },
    { id: "fever", when: has("urgent_signs", "fever"), referral: sameDay },
    { id: "urine", when: has("urgent_signs", "urine"), referral: sameDay },
    {
      id: "possible_fracture",
      when: all(is("injury", "minor"), any(is("age", "65_plus"), has("health_history", "bones", "steroids"))),
      referral: sameDay,
    },
    { id: "worsening_fast", when: is("trend", "much_worse"), referral: sameDay },
    {
      id: "under_18",
      when: is("age", "under_18"),
      referral: {
        title: "This check is for adults",
        message:
          "Back pain in children and teenagers needs a different kind of check. "
          + "Ask a parent or guardian to book a visit with a doctor.",
        urgency: "see_doctor",
      },
    },
    {
      id: "pregnant",
      when: has("health_history", "pregnant"),
      referral: {
        title: "Please check with your care team first",
        message:
          "Exercises need to be chosen differently during pregnancy and after birth. "
          + "Contact your doctor or midwife before you start any exercises.",
        urgency: "see_doctor",
      },
    },
    { id: "leg_weakness_mild", when: is("leg_weakness", "mild"), referral: seeDoctor },
    {
      id: "health_history",
      when: has("health_history", "cancer", "bones", "steroids", "immune", "surgery"),
      referral: seeDoctor,
    },
    {
      id: "general_signs",
      when: has("general_signs", "weight_loss", "night_sweats", "night_pain", "lump"),
      referral: seeDoctor,
    },
    { id: "severe_unrelieved", when: all(atLeast("pain_now", 9), has("easers", "nothing")), referral: sameDay },
  ],
  modules: [
    {
      id: "understand",
      kind: "education",
      title: "Understanding your lower back",
      body: {
        intro: "Backs are strong and built to move. Most back pain isn't a sign of lasting damage, even when it hurts a lot.",
        steps: [
          "Pain is like an alarm. It can be loud even when nothing new is being harmed.",
          "Resting in bed for long periods tends to make backs stiffer. Gentle, regular movement is a better plan.",
          "Mild discomfort while you move is usually fine if it settles soon afterward.",
          "Scans often show normal changes in people who have no pain at all.",
        ],
      },
    },
    {
      id: "walking",
      kind: "exercise",
      title: "Short, easy walks",
      body: {
        intro: "Walking keeps your back moving without much load.",
        steps: [
          "Choose flat ground and comfortable shoes.",
          "Walk at a pace where you could still hold a conversation.",
          "Let your arms swing and your back relax.",
          "Add 2 to 3 minutes every few days if it feels fine the next morning.",
        ],
        amount: "10 minutes, once or twice a day. Start with 5 minutes if 10 is too much.",
        stopIf: stopRules,
      },
    },
    {
      id: "standing_extensions",
      kind: "exercise",
      title: "Standing back bends",
      body: {
        intro: "Leaning back felt better for you, so this is a good movement to repeat through the day.",
        steps: [
          "Stand with your feet hip-width apart and your hands on the back of your hips.",
          "Slowly lean back as far as is comfortable, keeping your knees straight.",
          "Pause for a second, then return to standing.",
          "It's a good sign if pain moves out of your buttock or leg toward the middle of your back.",
        ],
        amount: "10 times, 3 to 5 times a day. It works well as a break from sitting.",
        videos: [{ title: "Standing back bend" }],
        stopIf: stopRules,
      },
    },
    {
      id: "knees_to_chest",
      kind: "exercise",
      title: "Knees to chest",
      body: {
        intro: "Bending forward felt better for you, so this movement is a comfortable place to start.",
        steps: [
          "Lie on your back with your knees bent and your feet flat.",
          "Bring one knee toward your chest and hold it with your hands.",
          "Add the other knee if that's comfortable, and hold for 5 seconds.",
          "Lower one leg at a time.",
        ],
        amount: "10 times, 2 to 3 times a day.",
        videos: [{ title: "Knees to chest" }],
        stopIf: stopRules,
      },
    },
    {
      id: "gentle_mobility",
      kind: "exercise",
      title: "Gentle back movement",
      body: {
        intro: "Small, slow movements help your back loosen up without pushing it.",
        steps: [
          "Lie on your back with your knees bent and your feet flat.",
          "Tighten your belly gently and flatten your back into the floor for 3 seconds, then relax. Do this 10 times.",
          "Keep your knees together and let them roll slowly to one side, then the other. Do this 10 times.",
          "Stay in a range that feels easy.",
        ],
        amount: "One round, twice a day.",
        videos: [{ title: "Flatten your back" }, { title: "Knees side to side" }],
        stopIf: stopRules,
      },
    },
    {
      id: "strength",
      kind: "exercise",
      title: "Building back and hip strength",
      body: {
        intro: "Steady strength work helps your back handle more over time.",
        steps: [
          "Bridge: lie on your back with your knees bent. Lift your hips, hold for 3 seconds, then lower.",
          "Arm and leg reach: on hands and knees, reach one leg back and the opposite arm forward. Hold for 3 seconds and switch.",
          "Sit to stand: stand up from a chair slowly, without using your hands if you can.",
          "When 12 of each feels easy, add a third set.",
        ],
        amount: "2 sets of 8 to 12 of each, 3 days a week.",
        videos: [{ title: "Bridge" }, { title: "Arm and leg reach" }, { title: "Sit to stand" }],
        stopIf: stopRules,
      },
    },
    {
      id: "hip_hinge",
      kind: "exercise",
      title: "Bending and lifting with confidence",
      body: {
        intro: "There's no single perfect way to lift. This way shares the work with your hips while your back is sensitive.",
        steps: [
          "Stand with your feet shoulder-width apart and your knees slightly bent.",
          "Push your hips back as if closing a door behind you, and let your chest tip forward.",
          "Return to standing by pushing your hips forward.",
          "When that's comfortable, practice with a light object held close to your body.",
        ],
        amount: "2 sets of 10, once a day.",
        videos: [{ title: "Hip hinge" }],
        stopIf: stopRules,
      },
    },
    {
      id: "sitting_breaks",
      kind: "education",
      title: "Breaking up long periods of sitting",
      body: {
        intro: "No chair or posture is perfect. Changing position often matters more.",
        steps: [
          "Set a reminder to get up every 20 to 30 minutes, or sooner if your back asks for it.",
          "Stand, walk to another room, or do a few gentle movements for a minute or two.",
          "Try a rolled towel behind your lower back and keep it only if it helps.",
          "On long drives, plan stops to walk around.",
        ],
      },
    },
    {
      id: "leg_care",
      kind: "education",
      title: "When pain spreads into your leg",
      body: {
        intro: "Pain that travels from the back into the leg is common. Where it goes tells you how a movement is suiting you.",
        steps: [
          "If leg pain shrinks back toward your spine, keep doing what you're doing.",
          "If it travels further down your leg, stop that movement and try something gentler.",
          "Avoid long stretches that pull on the sore leg for now.",
          "Try lying on your side with a pillow between your knees when it's sore.",
        ],
      },
    },
    {
      id: "moving_safely",
      kind: "education",
      title: "Moving again when you're worried",
      body: {
        intro: "It makes sense to protect a sore back. Avoiding movement for too long can make it more sensitive.",
        steps: [
          "Pick one movement you've been avoiding, such as putting on socks.",
          "Try an easier version of it a few times a day, such as sitting down to do it.",
          "Notice how you feel an hour later, not only during the movement.",
          "Make it a little harder every few days.",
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
          "Break big jobs into 10 to 15 minute parts with a break between them.",
          "Switch between sitting, standing and moving tasks.",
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
          "Go to bed and get up at about the same time each day.",
          "On your side, put a pillow between your knees. On your back, put one under them.",
          "Spend 5 minutes breathing slowly before bed, with a longer breath out than in.",
          "If you can't sleep, get up for a short while instead of lying there in pain.",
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
          "For the first day or two, do less but keep moving.",
          "Go back to your usual activities step by step over the next week.",
          "Keep up one or two exercises when you feel well.",
        ],
      },
    },
  ],
  moduleRules: [
    { modules: ["understand"] },
    { when: leansBackBetter, modules: ["standing_extensions"] },
    { when: bendsBetter, modules: ["knees_to_chest"] },
    { when: all(not(leansBackBetter), not(bendsBetter)), modules: ["gentle_mobility"] },
    { when: not(has("aggravators", "walking")), modules: ["walking"] },
    { when: all(longLasting, not(atLeast("pain_now", 7))), modules: ["strength"] },
    { when: any(is("goal", "lifting"), has("aggravators", "bending", "lifting")), modules: ["hip_hinge"] },
    { when: any(is("goal", "sitting"), has("aggravators", "sitting")), modules: ["sitting_breaks"] },
    { when: legPain, modules: ["leg_care"] },
    { when: is("movement_worry", true), modules: ["moving_safely"] },
    { when: any(is("daily_impact", "a_lot"), atLeast("pain_worst", 7)), modules: ["pacing"] },
    { when: any(is("goal", "sleep"), has("stress_sleep", "poor_sleep", "stress")), modules: ["sleep_stress"] },
    { when: any(is("previous_episode", true), longLasting), modules: ["flare_plan"] },
  ],
  messages: [
    {
      id: "see_pt_leg",
      kind: "follow_up",
      when: is("leg_symptoms", "below_knee"),
      title: "Book a visit for your leg symptoms",
      text: "Pain or tingling below the knee is worth having checked in person. Book a doctor or physical therapist in the next week or two. You can start the gentle modules meanwhile.",
    },
    {
      id: "see_doctor_stiffness",
      kind: "follow_up",
      when: all(is("morning_stiffness", "long"), longLasting, isOneOf("age", "18_44")),
      title: "Mention your morning stiffness to a doctor",
      text: "Long-lasting back pain with more than 30 minutes of morning stiffness is worth talking about with a doctor. Book a routine visit.",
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
      when: all(any(is("daily_impact", "a_lot"), is("cough", true)), not(notImproving)),
      title: "Get some hands-on support",
      text: "Some of your answers suggest you'd benefit from an in-person visit with a doctor or physical therapist as well as these modules.",
    },
    {
      id: "prefers_back",
      kind: "insight",
      when: leansBackBetter,
      title: "Leaning back suits you right now",
      text: "It eased your pain, so we've picked a movement in that direction. Use it often, especially after sitting.",
    },
    {
      id: "prefers_forward",
      kind: "insight",
      when: bendsBetter,
      title: "Bending forward suits you right now",
      text: "It eased your pain, so we've picked a movement in that direction.",
    },
    {
      id: "no_direction",
      kind: "insight",
      when: all(not(leansBackBetter), not(bendsBetter)),
      title: "Start small and stay comfortable",
      text: "No single direction stood out as better, so we've picked gentle movements that stay in the middle.",
    },
    {
      id: "likes_movement",
      kind: "insight",
      when: has("easers", "walking"),
      title: "Moving helps you",
      text: "You feel better when you move around. Short, frequent walks are a good habit to build on.",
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
      "New trouble peeing, or losing control of your bladder or bowels",
      "Numbness around your genitals, buttocks or inner thighs",
      "Weakness in your legs that is new or getting worse, or symptoms down both legs",
      "Chest pain or trouble breathing",
    ],
    sameDay: [
      "Fever, chills or feeling very unwell",
      "Pain that gets worse quickly, or that nothing eases",
      "New numbness or tingling in a leg",
    ],
  },
} satisfies ContentSetSchema

export { lowerBackV2 }
