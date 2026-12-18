import { prisma } from '../database/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthenticatedParticipant } from './participant.types.js';

export type ComputedQuizAvailability =
  | 'NOT_STARTED'
  | 'WAITING'
  | 'ACTIVE'
  | 'ENDED'
  | 'COMPLETED';

export function computeExamAvailability(
  exam: {
    status: 'DRAFT' | 'SCHEDULED' | 'LIVE' | 'CLOSED';
    scheduledStartAt: Date | null;
    scheduledEndAt: Date | null;
  },
  attempt: { status: string; expiresAt: Date } | null,
  now = new Date()
): { availability: ComputedQuizAvailability; canStart: boolean; reason: string } {
  if (attempt && attempt.status !== 'IN_PROGRESS') {
    return { availability: 'COMPLETED', canStart: false, reason: 'Attempt already submitted' };
  }
  if (attempt && attempt.status === 'IN_PROGRESS') {
    if (now > attempt.expiresAt) {
      return { availability: 'ENDED', canStart: false, reason: 'Attempt time has expired' };
    }
    return { availability: 'ACTIVE', canStart: true, reason: 'Attempt in progress' };
  }

  if (exam.status === 'DRAFT') {
    return { availability: 'NOT_STARTED', canStart: false, reason: 'Exam is not published yet' };
  }
  if (exam.status === 'CLOSED') {
    return { availability: 'ENDED', canStart: false, reason: 'Exam has closed' };
  }
  if (exam.status === 'SCHEDULED') {
    if (exam.scheduledStartAt && now < exam.scheduledStartAt) {
      return { availability: 'WAITING', canStart: false, reason: 'Exam has not started yet' };
    }
    return { availability: 'WAITING', canStart: false, reason: 'Waiting for organizer to start exam' };
  }
  // exam.status === 'LIVE'
  if (exam.scheduledStartAt && now < exam.scheduledStartAt) {
    return { availability: 'WAITING', canStart: false, reason: 'Scheduled start time not reached' };
  }
  if (exam.scheduledEndAt && now > exam.scheduledEndAt) {
    return { availability: 'ENDED', canStart: false, reason: 'Scheduled end time has passed' };
  }
  return { availability: 'ACTIVE', canStart: true, reason: 'Exam is live' };
}

export async function getParticipantDashboard(participant: AuthenticatedParticipant) {
  const [team, exam] = await Promise.all([
    prisma.team.findUnique({
      where: { id: participant.teamId },
      select: {
        id: true,
        teamCode: true,
        name: true,
        status: true,
        members: {
          select: { id: true, fullName: true, email: true, isCaptain: true },
          orderBy: [{ isCaptain: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
        },
      },
    }),
    prisma.exam.findFirst({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        durationMinutes: true,
        totalMarks: true,
        status: true,
        scheduledStartAt: true,
        scheduledEndAt: true,
        resultsPublished: true,
        _count: { select: { questions: { where: { isActive: true, isTieBreak: false } } } },
      },
    }),
  ]);

  if (!team) {
    throw new AppError(404, 'Team not found');
  }

  let myAttempt: { id: string; status: string; startedAt: Date; expiresAt: Date; submittedAt: Date | null } | null = null;
  let teamAttempts: { memberId: string; status: string }[] = [];
  let teamResult: { status: string; submittedMembersCount: number } | null = null;

  if (exam) {
    const [att, allTeamAtts, tRes] = await Promise.all([
      prisma.participantAttempt.findUnique({
        where: { examId_memberId: { examId: exam.id, memberId: participant.memberId } },
        select: { id: true, status: true, startedAt: true, expiresAt: true, submittedAt: true },
      }),
      prisma.participantAttempt.findMany({
        where: { examId: exam.id, teamId: team.id },
        select: { memberId: true, status: true },
      }),
      prisma.teamQuizResult.findUnique({
        where: { examId_teamId: { examId: exam.id, teamId: team.id } },
        select: { status: true, submittedMembersCount: true },
      }),
    ]);
    myAttempt = att;
    teamAttempts = allTeamAtts;
    teamResult = tRes;
  }

  const attemptByMember = new Map(teamAttempts.map((a) => [a.memberId, a.status]));
  const membersProgress = team.members.map((m, idx) => {
    const st = attemptByMember.get(m.id);
    const quizStatus = !st ? 'NOT_STARTED' : st === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'SUBMITTED';
    return {
      memberId: m.id,
      fullName: m.fullName,
      memberPosition: idx + 1,
      quizStatus,
      submissionStatus: quizStatus === 'SUBMITTED' ? 'SUBMITTED' : 'PENDING',
    };
  });

  const completedMembers = membersProgress.filter((m) => m.submissionStatus === 'SUBMITTED').length;
  const totalMembers = team.members.length;
  const teamCompletionStatus = completedMembers === 3 ? 'COMPLETED' : 'PENDING';

  const availabilityInfo = exam
    ? computeExamAvailability(exam, myAttempt)
    : { availability: 'NOT_STARTED' as const, canStart: false, reason: 'No exam configured' };

  return {
    participant: {
      id: participant.credentialId,
      memberId: participant.memberId,
      fullName: participant.fullName,
      email: participant.email,
      memberPosition: participant.memberPosition,
    },
    team: {
      id: team.id,
      teamCode: team.teamCode,
      name: team.name,
      status: team.status,
      members: membersProgress,
    },
    quiz: exam
      ? {
          id: exam.id,
          title: exam.title,
          description: exam.description,
          durationMinutes: exam.durationMinutes,
          totalMarks: exam.totalMarks,
          totalQuestions: exam._count.questions,
          examStatus: exam.status,
          scheduledStartAt: exam.scheduledStartAt,
          scheduledEndAt: exam.scheduledEndAt,
          availability: availabilityInfo.availability,
          canStart: availabilityInfo.canStart,
          availabilityReason: availabilityInfo.reason,
          resultsPublished: exam.resultsPublished,
          attempt: myAttempt,
        }
      : null,
    teamProgress: {
      completedMembers,
      totalMembers,
      completionStatus: teamCompletionStatus,
      teamResultStatus: teamResult?.status ?? teamCompletionStatus,
    },
  };
}

export async function getParticipantTeam(participant: AuthenticatedParticipant) {
  const dashboard = await getParticipantDashboard(participant);
  return {
    team: dashboard.team,
    teamProgress: dashboard.teamProgress,
    currentParticipant: {
      memberId: participant.memberId,
      memberPosition: participant.memberPosition,
    },
  };
}

export async function getAvailableExams(participant: AuthenticatedParticipant) {
  const dashboard = await getParticipantDashboard(participant);
  return {
    exams: dashboard.quiz ? [dashboard.quiz] : [],
  };
}
