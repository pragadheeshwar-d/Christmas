import { prisma } from '../database/prisma.js';

export async function evaluateAndSubmitSession(sessionId: string, autoSubmitted = false) {
  return prisma.$transaction(async (tx) => {
    const existingSubmission = await tx.submission.findUnique({
      where: { sessionId },
      include: { sectionScores: { include: { section: true } } },
    });

    if (existingSubmission) {
      return existingSubmission;
    }

    const session = await tx.examSession.findUnique({
      where: { id: sessionId },
      include: {
        exam: { include: { sections: true } },
        sessionQuestions: {
          include: {
            question: {
              include: {
                options: true,
                section: true,
              },
            },
          },
        },
        answers: true,
      },
    });

    if (!session) {
      throw new Error('Exam session not found');
    }

    const answerMap = new Map(session.answers.map((a) => [a.questionId, a.selectedOptionId]));
    const sectionScoreMap = new Map<string, { score: number; maxScore: number; slug: string }>();

    for (const sec of session.exam.sections) {
      sectionScoreMap.set(sec.id, { score: 0, maxScore: sec.totalMarks, slug: sec.slug });
    }

    let totalScore = 0;

    for (const sq of session.sessionQuestions) {
      const q = sq.question;
      const selectedOptionId = answerMap.get(q.id);
      const secEntry = sectionScoreMap.get(q.sectionId);

      if (!selectedOptionId) continue;

      const selectedOpt = q.options.find((o) => o.id === selectedOptionId);
      if (!selectedOpt) continue;

      if (selectedOpt.isCorrect) {
        totalScore += q.marks;
        if (secEntry) secEntry.score += q.marks;
      } else if (session.exam.negativeMarkingEnabled) {
        const penalty = q.marks * session.exam.negativeMarkFraction;
        totalScore -= penalty;
        if (secEntry) secEntry.score -= penalty;
      }
    }

    let debuggingScore = 0;
    for (const entry of sectionScoreMap.values()) {
      if (entry.slug === 'debugging') {
        debuggingScore = entry.score;
      }
    }

    const now = new Date();

    await tx.examSession.update({
      where: { id: session.id },
      data: {
        status: 'SUBMITTED',
        submittedAt: now,
      },
    });

    const submission = await tx.submission.create({
      data: {
        examId: session.examId,
        teamId: session.teamId,
        sessionId: session.id,
        totalScore,
        debuggingScore,
        autoSubmitted,
        submittedAt: now,
        sectionScores: {
          create: Array.from(sectionScoreMap.entries()).map(([sectionId, val]) => ({
            sectionId,
            score: val.score,
            maxScore: val.maxScore,
          })),
        },
      },
      include: {
        sectionScores: { include: { section: true } },
      },
    });

    return submission;
  });
}

export async function recalculateRankings(examId: string) {
  const submissions = await prisma.submission.findMany({
    where: { examId },
    orderBy: [{ totalScore: 'desc' }, { debuggingScore: 'desc' }, { submittedAt: 'asc' }],
  });

  if (submissions.length === 0) return [];

  // Assign deterministic competition ranks based on (totalScore, debuggingScore)
  let currentRank = 1;
  const ranked = submissions.map((sub, idx) => {
    if (idx > 0) {
      const prev = submissions[idx - 1];
      if (sub.totalScore !== prev.totalScore || sub.debuggingScore !== prev.debuggingScore) {
        currentRank = idx + 1;
      }
    }
    return { ...sub, computedRank: currentRank };
  });

  // Check if there is a tie at the 10th qualifying position
  const tenthRankGroup = ranked.filter((r) => r.computedRank === 10 || (r.computedRank <= 10 && ranked.filter((x) => x.computedRank <= 10).length > 10 && r.computedRank === ranked[9]?.computedRank));
  const tieAtTenth = tenthRankGroup.length > 1;
  const tenthRankValue = ranked[9]?.computedRank;

  await prisma.$transaction(
    ranked.map((r) =>
      prisma.submission.update({
        where: { id: r.id },
        data: {
          rank: r.computedRank,
          isTieAtTenth: tieAtTenth && r.computedRank === tenthRankValue,
        },
      })
    )
  );

  return ranked;
}
