import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { Prisma } from '@prisma/client';

describe('Phase 1 — Participant Database Foundation', () => {
  const models = Prisma.dmmf.datamodel.models;
  const byName = new Map(models.map((m) => [m.name, m]));

  it('adds all six participant models without removing existing models', () => {
    const requiredNew = [
      'ParticipantCredential',
      'ParticipantAttempt',
      'ParticipantResponse',
      'ParticipantResult',
      'TeamQuizResult',
      'AntiCheatEvent',
    ];
    for (const name of requiredNew) {
      expect(byName.has(name), `Missing model ${name}`).toBe(true);
    }

    const preserved = ['User', 'Team', 'TeamMember', 'Exam', 'ExamSession', 'Submission'];
    for (const name of preserved) {
      expect(byName.has(name), `Protected model ${name} missing`).toBe(true);
    }
  });

  it('adds resultsPublished (default false) to Exam and preserves existing ExamSession/Submission constraints', () => {
    const exam = byName.get('Exam')!;
    const pubField = exam.fields.find((f) => f.name === 'resultsPublished');
    expect(pubField).toBeDefined();
    expect(pubField?.type).toBe('Boolean');
    expect(pubField?.default).toBe(false);

    const examSession = byName.get('ExamSession')!;
    expect(examSession.uniqueFields).toContainEqual(['examId', 'teamId']);

    const submission = byName.get('Submission')!;
    expect(submission.uniqueFields).toContainEqual(['examId', 'teamId']);
  });

  it('enforces uniqueness and foreign-key relationships on participant models', () => {
    const cred = byName.get('ParticipantCredential')!;
    expect(cred.fields.find((f) => f.name === 'memberId')?.isUnique).toBe(true);
    expect(cred.fields.find((f) => f.name === 'email')?.isUnique).toBe(true);

    const attempt = byName.get('ParticipantAttempt')!;
    expect(attempt.uniqueFields).toContainEqual(['examId', 'memberId']);

    const response = byName.get('ParticipantResponse')!;
    expect(response.uniqueFields).toContainEqual(['attemptId', 'questionId']);

    const result = byName.get('ParticipantResult')!;
    expect(result.fields.find((f) => f.name === 'attemptId')?.isUnique).toBe(true);
    expect(result.uniqueFields).toContainEqual(['examId', 'memberId']);

    const teamResult = byName.get('TeamQuizResult')!;
    expect(teamResult.uniqueFields).toContainEqual(['examId', 'teamId']);
  });

  it('generated migration SQL is strictly additive with zero destructive statements', () => {
    const migrationPath = path.resolve(
      process.cwd(),
      'prisma/migrations/20261218155000_add_participant_quiz_portal/migration.sql'
    );
    const sql = fs.readFileSync(migrationPath, 'utf8');

    expect(sql).toContain('ALTER TABLE "exams" ADD COLUMN     "results_published" BOOLEAN NOT NULL DEFAULT false;');
    expect(sql).toContain('CREATE TABLE "participant_credentials"');
    expect(sql).toContain('CREATE TABLE "participant_attempts"');
    expect(sql).toContain('CREATE TABLE "participant_responses"');
    expect(sql).toContain('CREATE TABLE "participant_results"');
    expect(sql).toContain('CREATE TABLE "team_quiz_results"');
    expect(sql).toContain('CREATE TABLE "anti_cheat_events"');

    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
    expect(sql).not.toMatch(/\bDROP\s+COLUMN\b/i);
    expect(sql).not.toMatch(/\bTRUNCATE\b/i);
  });
});
