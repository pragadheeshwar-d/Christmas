import { prisma } from '../database/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthenticatedParticipant } from './participant.types.js';

export async function getParticipantPublishedResults(participant: AuthenticatedParticipant) {
  const results = await prisma.participantResult.findMany({
    where: {
      memberId: participant.memberId,
      exam: { resultsPublished: true },
    },
    include: {
      exam: { select: { id: true, title: true, resultsPublished: true } },
    },
    orderBy: { evaluatedAt: 'desc' },
  });

  return {
    results: results.map((r) => ({
      examId: r.examId,
      examTitle: r.exam.title,
      participantName: participant.fullName,
      totalScore: r.totalScore,
      maxMarks: r.maxMarks,
      correctAnswers: r.correctCount,
      incorrectAnswers: r.incorrectCount,
      unansweredQuestions: r.unansweredCount,
      attemptedQuestions: r.correctCount + r.incorrectCount,
      accuracy: r.accuracy,
      evaluatedAt: r.evaluatedAt,
      resultsPublished: r.exam.resultsPublished,
    })),
  };
}

export async function getParticipantExamResult(
  participant: AuthenticatedParticipant,
  examId: string
) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    select: { id: true, title: true, resultsPublished: true },
  });
  if (!exam) {
    throw new AppError(404, 'Examination not found');
  }
  if (!exam.resultsPublished) {
    throw new AppError(403, 'Results have not been published yet');
  }

  const result = await prisma.participantResult.findUnique({
    where: { examId_memberId: { examId, memberId: participant.memberId } },
  });
  if (!result) {
    throw new AppError(404, 'Individual result not found');
  }

  return {
    result: {
      examId: exam.id,
      examTitle: exam.title,
      participantName: participant.fullName,
      teamName: participant.teamName,
      totalScore: result.totalScore,
      maxMarks: result.maxMarks,
      correctAnswers: result.correctCount,
      incorrectAnswers: result.incorrectCount,
      unansweredQuestions: result.unansweredCount,
      attemptedQuestions: result.correctCount + result.incorrectCount,
      accuracy: result.accuracy,
      evaluationStatus: 'EVALUATED',
      resultsPublished: exam.resultsPublished,
      evaluatedAt: result.evaluatedAt,
    },
  };
}

export async function getParticipantTeamResult(
  participant: AuthenticatedParticipant,
  examId: string
) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    select: { id: true, title: true, resultsPublished: true },
  });
  if (!exam) {
    throw new AppError(404, 'Examination not found');
  }
  if (!exam.resultsPublished) {
    throw new AppError(403, 'Results have not been published yet');
  }

  const [team, teamResult] = await Promise.all([
    prisma.team.findUnique({
      where: { id: participant.teamId },
      include: {
        members: {
          select: { id: true, fullName: true, isCaptain: true },
          orderBy: [{ isCaptain: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
        },
      },
    }),
    prisma.teamQuizResult.findUnique({
      where: { examId_teamId: { examId, teamId: participant.teamId } },
    }),
  ]);

  if (!team) {
    throw new AppError(404, 'Team not found');
  }

  const scores = [
    teamResult?.member1Score ?? null,
    teamResult?.member2Score ?? null,
    teamResult?.member3Score ?? null,
  ];

  return {
    teamResult: {
      examId: exam.id,
      examTitle: exam.title,
      teamName: team.name,
      teamCode: team.teamCode,
      completionStatus: teamResult?.status ?? 'PENDING',
      submittedMembersCount: teamResult?.submittedMembersCount ?? 0,
      teamTotalScore: teamResult?.status === 'COMPLETED' ? teamResult.averageScore : null,
      rank: teamResult?.status === 'COMPLETED' ? teamResult.rank : null,
      members: team.members.map((m, idx) => ({
        memberPosition: idx + 1,
        fullName: m.fullName,
        submissionStatus: scores[idx] !== null ? 'SUBMITTED' : 'PENDING',
        score: scores[idx],
      })),
    },
  };
}

export async function getPublishedLeaderboard(examId: string) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    select: { id: true, title: true, resultsPublished: true },
  });
  if (!exam) {
    throw new AppError(404, 'Examination not found');
  }
  if (!exam.resultsPublished) {
    throw new AppError(403, 'Leaderboard has not been published yet');
  }

  const entries = await prisma.teamQuizResult.findMany({
    where: { examId, status: 'COMPLETED', averageScore: { not: null } },
    include: { team: { select: { name: true, teamCode: true } } },
    orderBy: [{ rank: 'asc' }, { averageScore: 'desc' }, { completedAt: 'asc' }, { teamId: 'asc' }],
  });

  return {
    examId: exam.id,
    examTitle: exam.title,
    leaderboard: entries.map((e) => ({
      rank: e.rank,
      teamName: e.team.name,
      teamCode: e.team.teamCode,
      teamTotalScore: e.averageScore,
      completionStatus: e.status,
    })),
  };
}
