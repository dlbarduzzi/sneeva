import type {
  Answers,
  AnswerValue,
  ContentSetSchema,
  MessageSchema,
  ModuleSchema,
  SafetyNetSchema,
  UrgencySchema,
} from "@sneeva/assessment/content-schema"
import type { Progress } from "@sneeva/assessment/engine"
import type { Database } from "@sneeva/db/client"
import type { AssessmentStatus, AssessmentView, ReferralView, SummaryItem } from "#src/assessment-view"

import { TRPCError } from "@trpc/server"
import { and, desc, eq, inArray, notInArray, sql } from "drizzle-orm"

import { logger } from "@sneeva/logger/logger"
import { assessment, assessmentAnswer } from "@sneeva/db/schema"
import { getContent, resolveContent } from "@sneeva/assessment/registry"
import {
  buildResult,
  getActivePath,
  getMessages,
  getNextStep,
  getProgress,
  getQuestion,
  pruneAnswers,
  validateAnswer,
} from "@sneeva/assessment/engine"
import {
  assessmentIdSchema,
  goBackSchema,
  regionIds,
  startAssessmentSchema,
  submitAnswerSchema,
} from "@sneeva/validators/assessment"

import { env } from "#src/env"
import { protectedProcedure, router } from "#src/trpc"
import {
  buildSummary,
  currentView,
  questionView,
  referralFor,
  regionLabel,
} from "#src/assessment-view"

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0]
type Executor = Database | Transaction

type AssessmentRow = typeof assessment.$inferSelect

type RegionView = {
  id: string
  label: string
  available: boolean
}

type ListItem = {
  id: string
  region: string
  regionLabel: string
  status: AssessmentStatus
  startedAt: Date
  finishedAt: Date | null
  progress: Progress | null
  // Set for red-flagged assessments only.
  urgency: UrgencySchema | null
}

type VideoView = {
  title: string
  // Relative to the server's origin; the app also accepts a full URL, so clips can move to a CDN.
  // Null until the clip is ready.
  url: string | null
}

type ModuleView = {
  id: string
  kind: ModuleSchema["kind"]
  title: string
  // Null for content written before modules had instructions.
  body: {
    intro: string
    steps: string[]
    amount: string | null
    stopIf: string[]
    videos: VideoView[]
  } | null
}

type MessageView = Pick<MessageSchema, "id" | "kind" | "title" | "text">

type ResultView =
  | {
    status: "completed"
    summary: SummaryItem[]
    modules: ModuleView[]
    messages: MessageView[]
    safetyNet: SafetyNetSchema | null
  }
  | { status: "red_flagged", referral: ReferralView }

// A2: drafts are served everywhere except production.
const allowDraft = env.NODE_ENV !== "production"

function resolveFor(region: string, appVersion: string | null): ContentSetSchema | undefined {
  if (appVersion === null) {
    return undefined
  }
  return resolveContent({ region, appVersion, allowDraft })
}

function contentOf(row: AssessmentRow): ContentSetSchema {
  const content = getContent(row.contentId, row.contentVersion)
  if (content === undefined) {
    throw new Error(`Assessment content ${row.contentId} v${row.contentVersion} is not registered`)
  }
  return content
}

function moduleView(module: ModuleSchema): ModuleView {
  const { id, kind, title, body } = module
  return {
    id,
    kind,
    title,
    body: body === undefined
      ? null
      : {
          intro: body.intro,
          steps: body.steps,
          amount: body.amount ?? null,
          stopIf: body.stopIf ?? [],
          videos: (body.videos ?? []).map(({ file, title }) => ({
            title,
            url: file === undefined ? null : `/exercises/${file}.mp4`,
          })),
        },
  }
}

async function findOwned(
  db: Executor,
  id: string,
  userId: string,
  lock = false,
): Promise<AssessmentRow> {
  const query = db
    .select()
    .from(assessment)
    .where(and(eq(assessment.id, id), eq(assessment.userId, userId)))
  const [row] = lock ? await query.for("update") : await query
  if (row === undefined) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Assessment not found" })
  }
  return row
}

async function loadAnswers(db: Executor, assessmentIds: string[]): Promise<Map<string, Record<string, AnswerValue>>> {
  const byAssessment = new Map<string, Record<string, AnswerValue>>(assessmentIds.map(id => [id, {}]))
  if (assessmentIds.length === 0) {
    return byAssessment
  }
  const rows = await db
    .select({
      assessmentId: assessmentAnswer.assessmentId,
      questionId: assessmentAnswer.questionId,
      value: assessmentAnswer.value,
    })
    .from(assessmentAnswer)
    .where(inArray(assessmentAnswer.assessmentId, assessmentIds))
  for (const row of rows) {
    const answers = byAssessment.get(row.assessmentId)
    if (answers !== undefined) {
      answers[row.questionId] = row.value
    }
  }
  return byAssessment
}

async function loadAnswersFor(db: Executor, assessmentId: string): Promise<Record<string, AnswerValue>> {
  return (await loadAnswers(db, [assessmentId])).get(assessmentId) ?? {}
}

function sameAnswer(a: AnswerValue | undefined, b: AnswerValue): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

function logEvent(event: "started" | "red_flagged" | "completed", row: AssessmentRow): void {
  logger.info(
    { assessmentId: row.id, event, contentId: row.contentId, contentVersion: row.contentVersion },
    `assessment ${event}`,
  )
}

/** After an answer: the next question on the active path (saved answer included), or how it ended. */
function viewAfterAnswer(
  content: ContentSetSchema,
  answers: Answers,
  row: AssessmentRow,
  questionId: string,
): AssessmentView {
  if (row.status !== "in_progress") {
    return currentView(content, answers, row)
  }
  const path = getActivePath(content, answers)
  const nextId = path[path.indexOf(questionId) + 1]
  const next = nextId === undefined ? undefined : getQuestion(content, nextId)
  if (next === undefined || getNextStep(content, answers).kind !== "question") {
    return currentView(content, answers, row)
  }
  return questionView(content, answers, row.id, row.status, next)
}

const assessmentRouter = router({
  regions: protectedProcedure.query(({ ctx }): RegionView[] =>
    regionIds.map(id => ({
      id,
      label: regionLabel(id),
      available: resolveFor(id, ctx.appVersion) !== undefined,
    })),
  ),

  start: protectedProcedure
    .input(startAssessmentSchema)
    .mutation(async ({ ctx, input }): Promise<{ id: string, resumed: boolean }> => {
      const userId = ctx.session.user.id
      const findInProgress = async (): Promise<AssessmentRow | undefined> => {
        const [row] = await ctx.db
          .select()
          .from(assessment)
          .where(and(
            eq(assessment.userId, userId),
            eq(assessment.region, input.region),
            eq(assessment.status, "in_progress"),
          ))
        return row
      }

      const existing = await findInProgress()
      if (existing !== undefined) {
        return { id: existing.id, resumed: true }
      }

      const content = resolveFor(input.region, ctx.appVersion)
      if (content === undefined) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: "This area isn't available in your version of the app",
        })
      }

      const [created] = await ctx.db
        .insert(assessment)
        .values({ userId, region: input.region, contentId: content.id, contentVersion: content.version })
        .onConflictDoNothing()
        .returning()
      if (created === undefined) {
        // Another request created it first (unique in-progress index).
        const raced = await findInProgress()
        if (raced === undefined) {
          throw new Error("Assessment insert conflicted but no in-progress row was found")
        }
        return { id: raced.id, resumed: true }
      }
      logEvent("started", created)
      return { id: created.id, resumed: false }
    }),

  get: protectedProcedure
    .input(assessmentIdSchema)
    .query(async ({ ctx, input }): Promise<AssessmentView> => {
      const row = await findOwned(ctx.db, input.id, ctx.session.user.id)
      const answers = await loadAnswersFor(ctx.db, row.id)
      return currentView(contentOf(row), answers, row)
    }),

  answer: protectedProcedure
    .input(submitAnswerSchema)
    .mutation(async ({ ctx, input }): Promise<AssessmentView> => {
      const userId = ctx.session.user.id
      const { view, event, row } = await ctx.db.transaction(async (tx) => {
        const row = await findOwned(tx, input.id, userId, true)
        const content = contentOf(row)
        const answers = await loadAnswersFor(tx, row.id)

        if (row.status !== "in_progress") {
          // A retry of the answer that finished the assessment gets the same result.
          if (sameAnswer(answers[input.questionId], input.value)) {
            return { view: currentView(content, answers, row), event: null, row }
          }
          throw new TRPCError({ code: "CONFLICT", message: "This assessment is already finished" })
        }

        const question = getQuestion(content, input.questionId)
        const step = getNextStep(content, answers)
        const onPath = getActivePath(content, answers).includes(input.questionId)
        const isCurrent = step.kind === "question" && step.question.id === input.questionId
        if (question === undefined || (!onPath && !isCurrent)) {
          throw new TRPCError({ code: "CONFLICT", message: "This question isn't part of the assessment right now" })
        }

        const result = validateAnswer(question, input.value)
        if (!result.ok) {
          throw new TRPCError({ code: "BAD_REQUEST", message: result.error })
        }

        const next = pruneAnswers(content, { ...answers, [input.questionId]: result.value })
        const kept = Object.keys(next)
        await tx
          .delete(assessmentAnswer)
          .where(and(eq(assessmentAnswer.assessmentId, row.id), notInArray(assessmentAnswer.questionId, kept)))
        if (!sameAnswer(answers[input.questionId], result.value)) {
          await tx
            .insert(assessmentAnswer)
            .values({ assessmentId: row.id, questionId: input.questionId, value: result.value })
            .onConflictDoUpdate({
              target: [assessmentAnswer.assessmentId, assessmentAnswer.questionId],
              set: { value: result.value, answeredAt: sql`now()` },
            })
        }

        const after = getNextStep(content, next)
        const now = new Date()
        const [updated] = await tx
          .update(assessment)
          .set(
            after.kind === "red_flag"
              ? { status: "red_flagged", redFlagId: after.redFlag.id, finishedAt: now }
              : after.kind === "complete"
                ? { status: "completed", moduleIds: buildResult(content, next), finishedAt: now }
                : { updatedAt: now },
          )
          .where(eq(assessment.id, row.id))
          .returning()
        if (updated === undefined) {
          throw new Error("Assessment row disappeared inside its transaction")
        }
        const event = after.kind === "red_flag"
          ? "red_flagged" as const
          : after.kind === "complete" ? "completed" as const : null
        return { view: viewAfterAnswer(content, next, updated, input.questionId), event, row: updated }
      })
      if (event !== null) {
        logEvent(event, row)
      }
      return view
    }),

  back: protectedProcedure
    .input(goBackSchema)
    .query(async ({ ctx, input }): Promise<AssessmentView> => {
      const row = await findOwned(ctx.db, input.id, ctx.session.user.id)
      if (row.status !== "in_progress") {
        throw new TRPCError({ code: "CONFLICT", message: "This assessment is already finished" })
      }
      const content = contentOf(row)
      const answers = await loadAnswersFor(ctx.db, row.id)
      const path = getActivePath(content, answers)
      const step = getNextStep(content, answers)
      const index = path.indexOf(input.questionId)
      const fromIndex = index !== -1
        ? index
        : step.kind === "question" && step.question.id === input.questionId ? path.length : -1
      const previousId = fromIndex > 0 ? path[fromIndex - 1] : undefined
      const previous = previousId === undefined ? undefined : getQuestion(content, previousId)
      if (previous === undefined) {
        throw new TRPCError({ code: "CONFLICT", message: "There's no earlier question" })
      }
      return questionView(content, answers, row.id, row.status, previous)
    }),

  list: protectedProcedure.query(async ({ ctx }): Promise<ListItem[]> => {
    const rows = await ctx.db
      .select()
      .from(assessment)
      .where(eq(assessment.userId, ctx.session.user.id))
      .orderBy(sql`${assessment.status} = 'in_progress' desc`, desc(assessment.startedAt))
    const inProgress = rows.filter(r => r.status === "in_progress")
    const answers = await loadAnswers(ctx.db, inProgress.map(r => r.id))
    return rows.map(row => ({
      id: row.id,
      region: row.region,
      regionLabel: regionLabel(row.region),
      status: row.status,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt,
      progress: row.status === "in_progress" ? getProgress(contentOf(row), answers.get(row.id) ?? {}) : null,
      urgency: row.status === "red_flagged" ? referralFor(contentOf(row), row.redFlagId).urgency : null,
    }))
  }),

  result: protectedProcedure
    .input(assessmentIdSchema)
    .query(async ({ ctx, input }): Promise<ResultView> => {
      const row = await findOwned(ctx.db, input.id, ctx.session.user.id)
      const content = contentOf(row)
      if (row.status === "red_flagged") {
        return { status: "red_flagged", referral: referralFor(content, row.redFlagId) }
      }
      if (row.status !== "completed") {
        throw new TRPCError({ code: "CONFLICT", message: "This assessment isn't finished yet" })
      }
      const answers = await loadAnswersFor(ctx.db, row.id)
      const modules = (row.moduleIds ?? []).flatMap((id) => {
        const found = content.modules.find(m => m.id === id)
        return found === undefined ? [] : [moduleView(found)]
      })
      return {
        status: "completed",
        summary: buildSummary(content, answers, row.region),
        modules,
        messages: getMessages(content, answers).map(({ id, kind, title, text }) => ({ id, kind, title, text })),
        safetyNet: content.safetyNet ?? null,
      }
    }),
})

export { assessmentRouter }
