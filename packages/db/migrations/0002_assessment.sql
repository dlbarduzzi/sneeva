CREATE TYPE "public"."assessment_status" AS ENUM('in_progress', 'completed', 'red_flagged');--> statement-breakpoint
CREATE TABLE "assessment" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"region" text NOT NULL,
	"content_id" text NOT NULL,
	"content_version" integer NOT NULL,
	"status" "assessment_status" DEFAULT 'in_progress' NOT NULL,
	"red_flag_id" text,
	"module_ids" text[],
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "assessment_finished_check" CHECK (("assessment"."status" = 'in_progress') = ("assessment"."finished_at" is null)),
	CONSTRAINT "assessment_red_flag_check" CHECK (("assessment"."status" = 'red_flagged') = ("assessment"."red_flag_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "assessment_answer" (
	"assessment_id" uuid NOT NULL,
	"question_id" text NOT NULL,
	"value" jsonb NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assessment_answer_assessment_id_question_id_pk" PRIMARY KEY("assessment_id","question_id")
);
--> statement-breakpoint
ALTER TABLE "assessment" ADD CONSTRAINT "assessment_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_answer" ADD CONSTRAINT "assessment_answer_assessment_id_assessment_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."assessment"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "assessment_userId_region_inProgress_idx" ON "assessment" USING btree ("user_id","region") WHERE "assessment"."status" = 'in_progress';--> statement-breakpoint
CREATE INDEX "assessment_userId_startedAt_idx" ON "assessment" USING btree ("user_id","started_at" DESC NULLS LAST);