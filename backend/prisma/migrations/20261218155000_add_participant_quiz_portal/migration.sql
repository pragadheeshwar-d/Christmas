-- CreateEnum
CREATE TYPE "ParticipantAttemptStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED');

-- CreateEnum
CREATE TYPE "TeamResultStatus" AS ENUM ('PENDING', 'COMPLETED');

-- AlterTable
ALTER TABLE "exams" ADD COLUMN     "results_published" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "participant_credentials" (
    "id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "member_position" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "participant_credentials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participant_attempts" (
    "id" TEXT NOT NULL,
    "exam_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "status" "ParticipantAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "last_heartbeat_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submitted_at" TIMESTAMP(3),
    "submission_reason" TEXT,
    "question_order_json" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "participant_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participant_responses" (
    "id" TEXT NOT NULL,
    "attempt_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "selected_option_id" TEXT,
    "marked_for_review" BOOLEAN NOT NULL DEFAULT false,
    "visited" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "participant_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participant_results" (
    "id" TEXT NOT NULL,
    "attempt_id" TEXT NOT NULL,
    "exam_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "correct_count" INTEGER NOT NULL,
    "incorrect_count" INTEGER NOT NULL,
    "unanswered_count" INTEGER NOT NULL,
    "marks_obtained" DOUBLE PRECISION NOT NULL,
    "negative_marks" DOUBLE PRECISION NOT NULL,
    "total_score" DOUBLE PRECISION NOT NULL,
    "max_marks" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "evaluated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "participant_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "team_quiz_results" (
    "id" TEXT NOT NULL,
    "exam_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "status" "TeamResultStatus" NOT NULL DEFAULT 'PENDING',
    "submitted_members_count" INTEGER NOT NULL DEFAULT 0,
    "member1_score" DOUBLE PRECISION,
    "member2_score" DOUBLE PRECISION,
    "member3_score" DOUBLE PRECISION,
    "average_score" DOUBLE PRECISION,
    "rank" INTEGER,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "team_quiz_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anti_cheat_events" (
    "id" TEXT NOT NULL,
    "attempt_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "exam_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "anti_cheat_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "participant_credentials_member_id_key" ON "participant_credentials"("member_id");

-- CreateIndex
CREATE UNIQUE INDEX "participant_credentials_email_key" ON "participant_credentials"("email");

-- CreateIndex
CREATE INDEX "participant_credentials_team_id_idx" ON "participant_credentials"("team_id");

-- CreateIndex
CREATE INDEX "participant_credentials_email_idx" ON "participant_credentials"("email");

-- CreateIndex
CREATE INDEX "participant_attempts_exam_id_team_id_idx" ON "participant_attempts"("exam_id", "team_id");

-- CreateIndex
CREATE INDEX "participant_attempts_status_idx" ON "participant_attempts"("status");

-- CreateIndex
CREATE UNIQUE INDEX "participant_attempts_exam_id_member_id_key" ON "participant_attempts"("exam_id", "member_id");

-- CreateIndex
CREATE INDEX "participant_responses_attempt_id_idx" ON "participant_responses"("attempt_id");

-- CreateIndex
CREATE UNIQUE INDEX "participant_responses_attempt_id_question_id_key" ON "participant_responses"("attempt_id", "question_id");

-- CreateIndex
CREATE UNIQUE INDEX "participant_results_attempt_id_key" ON "participant_results"("attempt_id");

-- CreateIndex
CREATE INDEX "participant_results_exam_id_team_id_idx" ON "participant_results"("exam_id", "team_id");

-- CreateIndex
CREATE UNIQUE INDEX "participant_results_exam_id_member_id_key" ON "participant_results"("exam_id", "member_id");

-- CreateIndex
CREATE INDEX "team_quiz_results_exam_id_status_average_score_idx" ON "team_quiz_results"("exam_id", "status", "average_score");

-- CreateIndex
CREATE UNIQUE INDEX "team_quiz_results_exam_id_team_id_key" ON "team_quiz_results"("exam_id", "team_id");

-- CreateIndex
CREATE INDEX "anti_cheat_events_attempt_id_created_at_idx" ON "anti_cheat_events"("attempt_id", "created_at");

-- CreateIndex
CREATE INDEX "anti_cheat_events_team_id_exam_id_idx" ON "anti_cheat_events"("team_id", "exam_id");

-- AddForeignKey
ALTER TABLE "participant_credentials" ADD CONSTRAINT "participant_credentials_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "team_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_credentials" ADD CONSTRAINT "participant_credentials_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_attempts" ADD CONSTRAINT "participant_attempts_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_attempts" ADD CONSTRAINT "participant_attempts_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_attempts" ADD CONSTRAINT "participant_attempts_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "team_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_responses" ADD CONSTRAINT "participant_responses_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "participant_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_responses" ADD CONSTRAINT "participant_responses_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_responses" ADD CONSTRAINT "participant_responses_selected_option_id_fkey" FOREIGN KEY ("selected_option_id") REFERENCES "question_options"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_results" ADD CONSTRAINT "participant_results_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "participant_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_results" ADD CONSTRAINT "participant_results_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_results" ADD CONSTRAINT "participant_results_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participant_results" ADD CONSTRAINT "participant_results_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "team_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "team_quiz_results" ADD CONSTRAINT "team_quiz_results_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "team_quiz_results" ADD CONSTRAINT "team_quiz_results_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anti_cheat_events" ADD CONSTRAINT "anti_cheat_events_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "participant_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anti_cheat_events" ADD CONSTRAINT "anti_cheat_events_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "team_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anti_cheat_events" ADD CONSTRAINT "anti_cheat_events_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anti_cheat_events" ADD CONSTRAINT "anti_cheat_events_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

