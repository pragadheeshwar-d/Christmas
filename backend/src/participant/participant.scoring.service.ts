import { Prisma } from '@prisma/client';
import { prisma } from '../database/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

interface QuestionOrderEntry {
  questionId: string;
  optionIds: string[];
}

export async function evaluateParticipantAttempt(attemptId: string) {
  return prisma.$transaction(async (tx) => {
    const existingResult = await tx.participantResult.findUnique({
      where: { attemptId },
    });
    if (existingResult) {
      return existingResult;
    }

    const attempt = await tx.participantAttempt.findUnique({
      where: { id: attemptId },
      include: {
        exam: {
          select: {
            id: true,
            negativeMarkingEnabled: true,
            negativeMarkFraction: true,
          },
        },
        responses: true,
      },
    });

    if (!attempt) {
      throw new AppError(404, 'Attempt not found');
    }
    if (attempt.status === 'IN_PROGRESS') {
      throw new AppError(409, 'Cannot evaluate an in-progress attempt');
    }

    const orderEntries: QuestionOrderEntry[] = JSON.parse(attempt.questionOrderJson);
    const questionIds = orderEntries.map((e) => e.questionId);

    const questions = await tx.question.findMany({
      where: { id: { in: questionIds } },
      select: {
        id: true,
        marks: true,
        options: { select: { id: true, isCorrect: true } },
      },
    });

    const qMap = new Map(questions.map((q) => [q.id, q]));
    const respMap = new Map(attempt.responses.map((r) => [r.questionId, r.selectedOptionId]));

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let marksObtained = 0;
    let negativeMarks = 0;
    let maxMarks = 0;

    for (const qId of questionIds) {
      const q = qMap.get(qId);
      if (!q) continue;
      maxMarks += q.marks;

      const selectedOptionId = respMap.get(qId);
      if (!selectedOptionId) {
        unansweredCount++;
        continue;
      }

      const selectedOpt = q.options.find((o) => o.id === selectedOptionId);
      if (!selectedOpt) {
        unansweredCount++;
        continue;
      }

      if (selectedOpt.isCorrect) {
        correctCount++;
        marksObtained += q.marks;
      } else {
        incorrectCount++;
        if (attempt.exam.negativeMarkingEnabled) {
          negativeMarks += q.marks * attempt.exam.negativeMarkFraction;
        }
      }
    }

    const totalScore = Number((marksObtained - negativeMarks).toFixed(4));
    const totalQuestions = questionIds.length;
    const accuracy = totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 100).toFixed(2)) : 0;

    await tx.participantAttempt.update({
      where: { id: attempt.id },
      data: { status: 'EVALUATED' },
    });

    try {
      return await tx.participantResult.create({
        data: {
          attemptId: attempt.id,
          examId: attempt.examId,
          teamId: attempt.teamId,
          memberId: attempt.memberId,
          correctCount,
          incorrectCount,
          unansweredCount,
          marksObtained,
          negativeMarks,
          totalScore,
          maxMarks,
          accuracy,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        const concurrent = await tx.participantResult.findUnique({ where: { attemptId: attempt.id } });
        if (concurrent) return concurrent;
      }
      throw err;
    }
  });
}

export async function aggregateTeamQuizResult(examId: string, teamId: string) {
  return prisma.$transaction(async (tx) => {
    const team = await tx.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          select: { id: true },
          orderBy: [{ isCaptain: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
        },
      },
    });

    if (!team) {
      throw new AppError(404, 'Team not found');
    }
    if (team.members.length < 3) {
      throw new AppError(409, 'Data integrity issue: team has fewer than 3 registered members');
    }

    const results = await tx.participantResult.findMany({
      where: { examId, teamId },
    });

    const resultByMember = new Map(results.map((r) => [r.memberId, r.totalScore]));
    const m1Score = resultByMember.get(team.members[0].id) ?? null;
    const m2Score = resultByMember.get(team.members[1].id) ?? null;
    const m3Score = resultByMember.get(team.members[2].id) ?? null;

    const allThreeEvaluated = m1Score !== null && m2Score !== null && m3Score !== null;
    const submittedMembersCount = [m1Score, m2Score, m3Score].filter((s) => s !== null).length;
    const teamTotalScore = allThreeEvaluated
      ? Number((m1Score + m2Score + m3Score).toFixed(4))
      : null;

    return tx.teamQuizResult.upsert({
      where: { examId_teamId: { examId, teamId } },
      update: {
        status: allThreeEvaluated ? 'COMPLETED' : 'PENDING',
        submittedMembersCount,
        member1Score: m1Score,
        member2Score: m2Score,
        member3Score: m3Score,
        averageScore: teamTotalScore,
        completedAt: allThreeEvaluated ? new Date() : null,
        ...(!allThreeEvaluated ? { rank: null } : {}),
      },
      create: {
        examId,
        teamId,
        status: allThreeEvaluated ? 'COMPLETED' : 'PENDING',
        submittedMembersCount,
        member1Score: m1Score,
        member2Score: m2Score,
        member3Score: m3Score,
        averageScore: teamTotalScore,
        completedAt: allThreeEvaluated ? new Date() : null,
      },
    });
  });
}

export async function recalculateTeamRankings(examId: string) {
  const completedTeams = await prisma.teamQuizResult.findMany({
    where: { examId, status: 'COMPLETED', averageScore: { not: null } },
    orderBy: [{ averageScore: 'desc' }, { completedAt: 'asc' }, { teamId: 'asc' }],
  });

  if (completedTeams.length === 0) return [];

  let currentRank = 1;
  const ranked = completedTeams.map((entry, idx) => {
    if (idx > 0 && entry.averageScore !== completedTeams[idx - 1].averageScore) {
      currentRank = idx + 1;
    }
    return { id: entry.id, rank: currentRank };
  });

  await prisma.$transaction(
    ranked.map((r) =>
      prisma.teamQuizResult.update({
        where: { id: r.id },
        data: { rank: r.rank },
      })
    )
  );

  return ranked;
}
