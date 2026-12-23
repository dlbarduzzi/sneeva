import type { ContentSetSchema } from "#src/content-schema"

import { all, any, atLeast, has, is, isOneOf, not } from "#src/conditions"

// DRAFT: written from public guidance. Sources and open clinical questions are in
// docs/assessment-content.md. Needs PT and legal approval before `approved`.

const emergency = {
  title: "Get medical help now",
  message:
    "Some of your answers can be a sign of a problem that needs emergency care. "
    + "Call 911 or go to the nearest emergency department now. Don't walk on the leg if it hurts, and don't drive yourself.",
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

const injured = is("injury", true)
const longLasting = isOneOf("duration", "3_12m", "gt_12m")
const swollen = isOneOf("swelling", "little", "a_lot")
const irritable = any(atLeast("pain_now", 7), is("swelling", "a_lot"))

const stopRules = [
  "Your knee pain goes above 5 out of 10 while you exercise",
  "Your knee is more painful or swollen the next morning",
  "Your knee locks or gives way",
]

const kneeV1 = {
  id: "knee",
  regions: ["knee_left", "knee_right"],
  version: 1,
  status: "draft",
  minAppVersion: "1.0.0",
  startQuestionId: "emergency_signs",
  screeningEndsAt: "general_signs",
  questions: [
    {
      id: "emergency_signs",
      type: "multi_choice",
      prompt: "Do you have any of these right now?",
      help: "Select all that apply.",
      options: [
        { id: "breathing", label: "Chest pain, trouble breathing or coughing up blood" },
        { id: "deformed", label: "My knee looks out of place or has changed shape" },
        { id: "cold_foot", label: "My foot is cold, pale, blue or numb" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "joint_signs" }],
    },
    {
      id: "joint_signs",
      type: "multi_choice",
      prompt: "Have you noticed any of these?",
      help: "Compare with your other knee and leg. Select all that apply.",
      options: [
        { id: "hot_red", label: "My knee is hot, or the skin around it has changed color" },
        { id: "fever", label: "Fever, chills or feeling very unwell" },
        { id: "calf", label: "Pain, swelling, warmth or color change in one calf or thigh" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "swelling" }],
    },
    {
      id: "swelling",
      type: "single_choice",
      prompt: "Is your knee swollen?",
      options: [
        { id: "none", label: "No" },
        { id: "little", label: "A little, or only after activity" },
        { id: "a_lot", label: "Yes, clearly bigger than the other one" },
      ],
      next: [{ goto: "walk_steps" }],
    },
    {
      id: "walk_steps",
      type: "yes_no",
      prompt: "Can you put weight on this leg and take 4 steps?",
      help: "Limping is fine. If you're not sure it's safe to try, answer No.",
      next: [{ goto: "motion" }],
    },
    {
      id: "motion",
      type: "single_choice",
      prompt: "Can you bend and straighten your knee?",
      options: [
        { id: "full", label: "Yes, fully or almost fully" },
        { id: "stiff", label: "Partly. It's stiff or sore at the end" },
        { id: "under_90", label: "I can't bend it to a right angle, as when sitting in a chair" },
        { id: "locked", label: "It's stuck, and I can't straighten it" },
      ],
      next: [{ goto: "injury" }],
    },
    {
      id: "injury",
      type: "yes_no",
      prompt: "Has this knee been injured in the last 4 weeks?",
      help: "For example, a twist, a fall or a hit.",
      next: [
        { when: injured, goto: "injury_signs" },
        { goto: "giving_way" },
      ],
    },
    {
      id: "injury_signs",
      type: "multi_choice",
      prompt: "What did you notice when it happened, or since?",
      help: "Select all that apply.",
      options: [
        { id: "high_force", label: "It was a hard impact, such as a car crash or a fall from a height" },
        { id: "bone_pain", label: "It's very sore when I press my kneecap or the bony bump on the outside, just below the knee" },
        { id: "pop", label: "I felt or heard a pop" },
        { id: "fast_swelling", label: "It swelled up within a few hours" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "giving_way" }],
    },
    {
      id: "giving_way",
      type: "single_choice",
      prompt: "Does your knee give way or catch?",
      help: "Clicking that doesn't hurt is common and doesn't count.",
      options: [
        { id: "no", label: "No" },
        { id: "feels", label: "It sometimes feels like it might give way" },
        { id: "catches", label: "It catches or locks for a moment, then frees up" },
        { id: "gives_way", label: "It gives way, and I've fallen or nearly fallen" },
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
        { id: "45_54", label: "45 to 54" },
        { id: "55_plus", label: "55 or older" },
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
        { id: "surgery", label: "Surgery or an injection in this knee in the last 3 months" },
        { id: "replacement", label: "This knee has been replaced" },
        { id: "immune", label: "A weak immune system, or a recent serious infection" },
        { id: "bones", label: "Osteoporosis, or steroid pills for 3 months or more" },
        { id: "blood", label: "I take blood thinners or have a bleeding condition" },
        { id: "clots", label: "A past blood clot, or surgery, a leg cast or long bed rest in the last 3 months" },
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
        { id: "night_pain", label: "Pain that wakes me and doesn't ease in any position" },
        { id: "lump", label: "A new hard lump near my knee" },
        { id: "other_joints", label: "Other joints that are swollen or stiff too" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "location" }],
    },
    {
      id: "location",
      type: "single_choice",
      prompt: "Where do you feel it most?",
      options: [
        { id: "front", label: "Front, around or behind the kneecap" },
        { id: "inner", label: "Inner side" },
        { id: "outer", label: "Outer side" },
        { id: "back", label: "Back of the knee" },
        { id: "all_over", label: "All over, or hard to say" },
      ],
      next: [{ goto: "hip_pain" }],
    },
    {
      id: "hip_pain",
      type: "yes_no",
      prompt: "Do you also have pain in your groin, hip or lower back?",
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
      next: [{ goto: "load_change" }],
    },
    {
      id: "load_change",
      type: "yes_no",
      prompt: "Did you do more than usual in the weeks before it started?",
      help: "For example, more running, stairs, kneeling, a new sport or a new job.",
      next: [{ goto: "aggravators" }],
    },
    {
      id: "aggravators",
      type: "multi_choice",
      prompt: "What makes it feel worse?",
      help: "Select all that apply.",
      options: [
        { id: "stairs", label: "Stairs or hills" },
        { id: "squatting", label: "Squatting or getting up from a chair" },
        { id: "kneeling", label: "Kneeling" },
        { id: "sitting", label: "Sitting with my knee bent for a long time" },
        { id: "walking", label: "Walking" },
        { id: "running", label: "Running or jumping" },
        { id: "twisting", label: "Twisting or turning" },
        { id: "none", label: "None of these", exclusive: true },
      ],
      next: [{ goto: "morning_stiffness" }],
    },
    {
      id: "morning_stiffness",
      type: "single_choice",
      prompt: "How stiff is your knee when you wake up?",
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
      prompt: "Are you avoiding movement or exercise because you're worried about hurting your knee?",
      next: [{ goto: "previous_episode" }],
    },
    {
      id: "previous_episode",
      type: "yes_no",
      prompt: "Have you had pain like this in this knee before?",
      // No movement check while the knee is very sore, swollen, unsteady or recently injured.
      next: [
        { when: any(irritable, injured, not(is("giving_way", "no"))), goto: "goal" },
        { goto: "sit_to_stand" },
      ],
    },
    {
      id: "sit_to_stand",
      type: "single_choice",
      prompt: "Slowly stand up from a chair and sit back down. How does your knee feel?",
      help: "Use a firm chair against a wall, up to 5 times. Use your hands if you need to. Skip this if you feel unsteady.",
      options: [
        { id: "easy", label: "Fine, or only slightly sore" },
        { id: "sore", label: "Sore, but I can do it" },
        { id: "hands", label: "I need my hands to get up" },
        { id: "stopped", label: "Too painful, so I stopped" },
        { id: "skipped", label: "I didn't try" },
      ],
      next: [{ goto: "goal" }],
    },
    {
      id: "goal",
      type: "single_choice",
      prompt: "What would you most like to get back to?",
      options: [
        { id: "walking", label: "Walking comfortably" },
        { id: "stairs", label: "Going up and down stairs" },
        { id: "running", label: "Running or sport" },
        { id: "kneeling", label: "Kneeling or squatting" },
        { id: "daily_tasks", label: "Everyday tasks at home" },
      ],
      next: [{ goto: "end" }],
    },
  ],
  redFlags: [
    {
      id: "emergency_signs",
      when: has("emergency_signs", "breathing", "deformed", "cold_foot"),
      referral: emergency,
    },
    {
      id: "joint_infection",
      when: all(has("joint_signs", "hot_red"), has("joint_signs", "fever")),
      referral: emergency,
    },
    { id: "high_force_injury", when: has("injury_signs", "high_force"), referral: emergency },
    { id: "hot_or_unwell", when: has("joint_signs", "hot_red", "fever"), referral: sameDay },
    { id: "possible_clot", when: has("joint_signs", "calf"), referral: sameDay },
    { id: "cannot_walk", when: is("walk_steps", false), referral: sameDay },
    { id: "cannot_bend", when: isOneOf("motion", "under_90", "locked"), referral: sameDay },
    { id: "bone_pain", when: has("injury_signs", "bone_pain"), referral: sameDay },
    {
      id: "injury_bleeding",
      when: all(injured, has("health_history", "blood", "bones", "replacement")),
      referral: sameDay,
    },
    {
      id: "swollen_after_surgery",
      when: all(swollen, has("health_history", "surgery", "replacement", "immune")),
      referral: sameDay,
    },
    { id: "clot_risk_back", when: all(has("health_history", "clots"), is("location", "back")), referral: sameDay },
    { id: "worsening_fast", when: is("trend", "much_worse"), referral: sameDay },
    { id: "severe", when: atLeast("pain_now", 9), referral: sameDay },
    {
      id: "under_18",
      when: is("age", "under_18"),
      referral: {
        title: "This check is for adults",
        message:
          "Knee pain in children and teenagers needs a different kind of check. "
          + "Ask a parent or guardian to book a visit with a doctor.",
        urgency: "see_doctor",
      },
    },
    {
      id: "significant_injury",
      when: any(has("injury_signs", "pop", "fast_swelling"), all(injured, is("giving_way", "gives_way"))),
      referral: seeDoctor,
    },
    { id: "injury_over_55", when: all(injured, is("age", "55_plus")), referral: seeDoctor },
    { id: "gives_way", when: is("giving_way", "gives_way"), referral: seeDoctor },
    {
      id: "health_history",
      when: has("health_history", "cancer", "surgery", "replacement", "immune"),
      referral: seeDoctor,
    },
    {
      id: "general_signs",
      when: has("general_signs", "weight_loss", "night_pain", "lump"),
      referral: seeDoctor,
    },
    {
      id: "several_joints",
      when: has("general_signs", "other_joints"),
      referral: seeDoctor,
    },
    { id: "large_swelling", when: is("swelling", "a_lot"), referral: seeDoctor },
  ],
  modules: [
    {
      id: "understand",
      kind: "education",
      title: "Understanding your knee",
      body: {
        intro: "Knees adapt to what you ask of them. Pain often means the knee is sensitive right now, not that it's wearing out.",
        steps: [
          "The right amount of movement and strength work is good for knees, including sore ones.",
          "Pain up to about 3 to 5 out of 10 during exercise is usually fine if it settles by the next morning.",
          "Clicking or creaking without pain is common.",
          "If a day was too much, do less the next day instead of stopping completely.",
        ],
      },
    },
    {
      id: "calm_down",
      kind: "education",
      title: "Settling a sore or swollen knee",
      body: {
        intro: "For the next few days, give your knee less to do without resting it completely.",
        steps: [
          "Cut back on the activities that make it swell or ache the next day.",
          "Put a cold pack wrapped in a towel on it for up to 20 minutes, a few times a day.",
          "Rest with your leg raised on a pillow when you can.",
          "Bend and straighten it gently every hour or two so it doesn't stiffen up.",
        ],
      },
    },
    {
      id: "gentle_motion",
      kind: "exercise",
      title: "Heel slides",
      body: {
        intro: "Easy bending and straightening helps a stiff knee move more freely.",
        steps: [
          "Sit or lie with your leg out straight and a sock on your foot.",
          "Slide your heel slowly toward you until you feel a light stretch.",
          "Pause for 2 seconds, then slide it back until your knee is as straight as is comfortable.",
        ],
        amount: "10 times, 2 to 3 times a day.",
        videos: [{ title: "Heel slide" }],
        stopIf: stopRules,
      },
    },
    {
      id: "thigh_sets",
      kind: "exercise",
      title: "Thigh squeezes and leg raises",
      body: {
        intro: "These work the front of your thigh without bending your knee under load.",
        steps: [
          "Sit or lie with one leg straight and the other bent.",
          "Tighten the thigh of the straight leg and press the back of your knee down for 5 seconds. Do this 10 times.",
          "Then keep that thigh tight and lift the leg about 12 inches. Hold for 3 seconds and lower slowly.",
          "Skip the lift if it hurts your back or your knee.",
        ],
        amount: "2 sets of 10, once a day.",
        videos: [{ title: "Thigh squeeze" }, { title: "Leg raise" }],
        stopIf: stopRules,
      },
    },
    {
      id: "hip_strength",
      kind: "exercise",
      title: "Hip and glute strength",
      body: {
        intro: "Your hips help steer your knees. Working both suits many sore knees.",
        steps: [
          "Bridge: lie on your back with your knees bent. Lift your hips, hold for 3 seconds, then lower.",
          "Side leg raise: lie on your side with your legs straight. Lift the top leg about 12 inches, then lower slowly.",
          "When 12 of each feels easy, add a third set.",
        ],
        amount: "2 sets of 8 to 12 of each, 3 days a week.",
        videos: [{ title: "Bridge" }, { title: "Side leg raise" }],
        stopIf: stopRules,
      },
    },
    {
      id: "chair_squats",
      kind: "exercise",
      title: "Chair stands",
      body: {
        intro: "Getting up from a chair is a simple way to build strength for stairs and daily life.",
        steps: [
          "Use a firm chair against a wall. Add a cushion to make it easier.",
          "Stand up slowly with your weight even on both feet, then lower for a count of 3.",
          "Let your knees point the same way as your toes.",
          "Use your hands at first if you need to, and use them less over time.",
        ],
        amount: "2 sets of 8 to 12, 3 days a week.",
        videos: [{ title: "Chair stand" }],
        stopIf: stopRules,
      },
    },
    {
      id: "step_ups",
      kind: "exercise",
      title: "Low step-ups",
      body: {
        intro: "This builds up the exact movement you need for stairs.",
        steps: [
          "Stand in front of a low step with a rail or wall beside you.",
          "Put your whole foot on the step and stand up slowly.",
          "Lower yourself for a count of 3, using the rail for balance.",
          "Start with a lower step if this is sore.",
        ],
        amount: "2 sets of 8 on each leg, 3 days a week.",
        videos: [{ title: "Low step-up" }],
        stopIf: stopRules,
      },
    },
    {
      id: "low_impact",
      kind: "exercise",
      title: "Easy cardio for sore knees",
      body: {
        intro: "Regular, low-impact movement keeps you fit while your knee settles.",
        steps: [
          "Choose what feels best: flat walking, cycling with the seat high, or swimming.",
          "Keep a pace where you could still hold a conversation.",
          "Two short sessions count as much as one long one.",
          "Add about 5 minutes a week if your knee feels fine the next morning.",
        ],
        amount: "10 to 20 minutes, 3 to 5 days a week.",
        stopIf: stopRules,
      },
    },
    {
      id: "stairs",
      kind: "education",
      title: "Making stairs easier",
      body: {
        intro: "Stairs load the knee more than flat walking. A few changes can take the edge off for now.",
        steps: [
          "Going up, lead with your less sore leg. Going down, lead with the sore one.",
          "Hold the rail and take one step at a time when it's sore.",
          "Lean forward slightly from your hips on the way up.",
          "Go back to normal stairs a few steps at a time.",
        ],
      },
    },
    {
      id: "kneeling_sitting",
      kind: "education",
      title: "Kneeling and sitting with a sore knee",
      body: {
        intro: "Long spells with a bent knee can make it ache. That doesn't mean it's being harmed.",
        steps: [
          "Straighten your leg or stand up every 20 to 30 minutes.",
          "Pick an aisle seat when you can, so you can stretch your leg.",
          "Use a thick cushion or knee pads for kneeling, and keep it short.",
          "Build kneeling back up slowly, a minute or so at a time.",
        ],
      },
    },
    {
      id: "return_to_running",
      kind: "education",
      title: "Building back up to running and sport",
      body: {
        intro: "Knees often get sore when activity jumps up faster than they can adapt.",
        steps: [
          "Drop back to an amount that doesn't make your knee worse the next morning.",
          "Start with short run and walk intervals on flat ground.",
          "Change one thing at a time: distance, speed or hills.",
          "Leave a rest day between harder sessions.",
          "Wait for pain-free stairs and hopping before you return to jumping or cutting sports.",
        ],
      },
    },
    {
      id: "moving_safely",
      kind: "education",
      title: "Moving again when you're worried",
      body: {
        intro: "It makes sense to protect a sore knee. Avoiding movement for too long can make it weaker and more sensitive.",
        steps: [
          "Pick one activity you've been avoiding, such as a short walk or a low step.",
          "Do an easier version of it a few times a week.",
          "Judge it by how your knee feels the next morning, not only in the moment.",
          "Make it a little harder each week.",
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
          "For a few days, cut your activity by about half but keep moving.",
          "Build back up over the next week or two.",
          "Keep up your strength exercises twice a week when you feel well.",
        ],
      },
    },
  ],
  moduleRules: [
    { modules: ["understand"] },
    { when: any(irritable, swollen, injured), modules: ["calm_down"] },
    { when: any(is("motion", "stiff"), isOneOf("morning_stiffness", "short", "long"), injured), modules: ["gentle_motion"] },
    {
      when: any(irritable, injured, isOneOf("sit_to_stand", "stopped", "hands", "skipped"), not(is("giving_way", "no"))),
      modules: ["thigh_sets"],
    },
    { when: not(any(irritable, injured)), modules: ["hip_strength"] },
    { when: isOneOf("sit_to_stand", "easy", "sore", "hands"), modules: ["chair_squats"] },
    {
      when: all(is("sit_to_stand", "easy"), any(has("aggravators", "stairs"), isOneOf("goal", "stairs", "running"))),
      modules: ["step_ups"],
    },
    { when: not(any(irritable, injured)), modules: ["low_impact"] },
    { when: any(has("aggravators", "stairs"), is("goal", "stairs")), modules: ["stairs"] },
    {
      when: any(has("aggravators", "kneeling", "sitting"), is("goal", "kneeling")),
      modules: ["kneeling_sitting"],
    },
    {
      when: any(is("goal", "running"), has("aggravators", "running")),
      modules: ["return_to_running"],
    },
    { when: is("movement_worry", true), modules: ["moving_safely"] },
    { when: any(is("previous_episode", true), longLasting), modules: ["flare_plan"] },
  ],
  messages: [
    {
      id: "see_pt_catching",
      kind: "follow_up",
      when: isOneOf("giving_way", "feels", "catches"),
      title: "Have the catching or unsteadiness checked",
      text: "A knee that catches or feels like it might give way is worth having examined. Book a doctor or physical therapist in the next week or two, and hold on to something when you exercise.",
    },
    {
      id: "see_pt_injury",
      kind: "follow_up",
      when: injured,
      title: "Have your knee checked if it isn't settling",
      text: "If your knee isn't clearly better two weeks after the injury, book a visit with a doctor or physical therapist.",
    },
    {
      id: "clot_risk",
      kind: "follow_up",
      when: has("health_history", "clots"),
      title: "Keep an eye on your calf and thigh",
      text: "Because of your history, get seen the same day if one leg becomes swollen, warm, painful or a different color.",
    },
    {
      id: "check_exercise",
      kind: "follow_up",
      when: has("health_history", "bones", "blood"),
      title: "Tell your doctor you're starting exercises",
      text: "With your health history, check with your doctor that these exercises suit you, and take extra care not to fall.",
    },
    {
      id: "hip_or_back",
      kind: "follow_up",
      when: is("hip_pain", true),
      title: "Your hip or back may be involved",
      text: "Pain from the hip or lower back is sometimes felt in the knee. If your knee isn't improving in two weeks, ask a doctor or physical therapist to check all three.",
    },
    {
      id: "see_doctor_stiffness",
      kind: "follow_up",
      when: is("morning_stiffness", "long"),
      title: "Mention your morning stiffness to a doctor",
      text: "More than 30 minutes of morning stiffness is worth talking about with a doctor. Book a routine visit.",
    },
    {
      id: "see_pt_not_improving",
      kind: "follow_up",
      when: any(
        is("trend", "worse"),
        all(isOneOf("duration", "6_12w", "3_12m", "gt_12m"), not(is("trend", "better"))),
        is("daily_impact", "a_lot"),
      ),
      title: "Plan a visit with a professional",
      text: "Your pain has lasted a while, is getting worse, or is stopping you from doing things you need to do. A doctor or physical therapist can examine you and adjust your plan. Book a visit in the next couple of weeks.",
    },
    {
      id: "load_spike",
      kind: "insight",
      when: is("load_change", true),
      title: "Your knee may need time to catch up",
      text: "You did more than usual before this started. Easing back and building up slowly is a good place to start.",
    },
    {
      id: "bent_knee",
      kind: "insight",
      when: all(is("location", "front"), has("aggravators", "stairs", "squatting", "sitting", "kneeling")),
      title: "Bending under load bothers your knee most",
      text: "Stairs, squats and long sitting all load the front of the knee. We've picked hip and thigh exercises that build it back up.",
    },
    {
      id: "stiff_start",
      kind: "insight",
      when: all(is("morning_stiffness", "short"), isOneOf("age", "45_54", "55_plus")),
      title: "Your knee loosens up once you get going",
      text: "Short morning stiffness is common. Regular gentle movement and strength work are good habits to build.",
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
      "Chest pain, trouble breathing or coughing up blood",
      "A hot, red or swollen knee together with fever or feeling very unwell",
      "A knee that looks out of place, or a cold, pale or numb foot",
    ],
    sameDay: [
      "Pain, swelling, warmth or color change in one calf or thigh",
      "You can't put weight on your leg, or your knee is stuck",
      "A knee that becomes hot, red or suddenly very swollen",
    ],
  },
} satisfies ContentSetSchema

export { kneeV1 }
