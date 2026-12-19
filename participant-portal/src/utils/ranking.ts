import { LeaderboardEntry, RankedLeaderboardEntry, TeamMemberScoreItem } from '../types/portal';

/**
 * Computes the official 3-member team average ONLY when all 3 members have submitted.
 * Never treats missing members as zero and never computes a partial average.
 */
export function computeTeamAverage(members: TeamMemberScoreItem[]): {
  submittedCount: number;
  completionStatus: 'PENDING' | 'COMPLETED';
  teamAverage: number | null;
} {
  const submitted = members.filter((m) => m.submissionStatus === 'SUBMITTED' && m.score !== null);
  const submittedCount = submitted.length;

  if (members.length !== 3 || submittedCount < 3) {
    return {
      submittedCount,
      completionStatus: 'PENDING',
      teamAverage: null,
    };
  }

  const sum = members.reduce((acc, m) => acc + (m.score ?? 0), 0);
  return {
    submittedCount: 3,
    completionStatus: 'COMPLETED',
    teamAverage: Number((sum / 3).toFixed(2)),
  };
}

/**
 * Assigns competition ranking (1, 2, 2, 4) sorted descending by teamAverage.
 * Only COMPLETED teams are ranked.
 */
export function computeCompetitionLeaderboard(entries: LeaderboardEntry[]): RankedLeaderboardEntry[] {
  const completed = entries
    .filter((e) => e.completionStatus === 'COMPLETED')
    .slice()
    .sort((a, b) => b.teamAverage - a.teamAverage || a.teamName.localeCompare(b.teamName));

  let currentRank = 1;
  return completed.map((entry, idx) => {
    if (idx > 0 && entry.teamAverage < completed[idx - 1].teamAverage) {
      currentRank = idx + 1;
    }
    return { ...entry, rank: currentRank };
  });
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
