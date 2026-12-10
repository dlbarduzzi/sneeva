import { relations, sql } from "drizzle-orm"

import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

import { user } from "./auth"

const assessmentStatus = pgEnum("assessment_status", ["in_progress", "completed", "red_flagged"])

const assessment = pgTable(
  "assessment",
  {
    id: uuid("id")
      .default(sql`pg_catalog.gen_random_uuid()`)
      .primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    region: text("region").notNull(),
    contentId: text("content_id").notNull(),
    contentVersion: integer("content_version").notNull(),
    status: assessmentStatus("status").default("in_progress").notNull(),
    redFlagId: text("red_flag_id"),
    moduleIds: text("module_ids").array(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("assessment_userId_region_inProgress_idx")
      .on(table.userId, table.region)
      .where(sql`${table.status} = 'in_progress'`),
    index("assessment_userId_startedAt_idx").on(table.userId, table.startedAt.desc()),
    check(
      "assessment_finished_check",
      sql`(${table.status} = 'in_progress') = (${table.finishedAt} is null)`,
    ),
    check(
      "assessment_red_flag_check",
      sql`(${table.status} = 'red_flagged') = (${table.redFlagId} is not null)`,
    ),
  ],
)

const assessmentAnswer = pgTable(
  "assessment_answer",
  {
    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessment.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull(),
    value: jsonb("value").$type<string | string[] | number | boolean>().notNull(),
    answeredAt: timestamp("answered_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.assessmentId, table.questionId] })],
)

const assessmentRelations = relations(assessment, ({ one, many }) => ({
  user: one(user, {
    fields: [assessment.userId],
    references: [user.id],
  }),
  answers: many(assessmentAnswer),
}))

const assessmentAnswerRelations = relations(assessmentAnswer, ({ one }) => ({
  assessment: one(assessment, {
    fields: [assessmentAnswer.assessmentId],
    references: [assessment.id],
  }),
}))

export {
  assessment,
  assessmentAnswer,
  assessmentAnswerRelations,
  assessmentRelations,
  assessmentStatus,
}
