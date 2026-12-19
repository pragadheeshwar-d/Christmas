export type MemberQuizStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED';

export type QuizLifecycleState =
  | 'NOT_STARTED'
  | 'WAITING'
  | 'STARTING_SOON'
  | 'ACTIVE'
  | 'ENDED'
  | 'COMPLETED';

export type QuestionPaletteState =
  | 'NOT_VISITED'
  | 'NOT_ANSWERED'
  | 'ANSWERED'
  | 'MARKED_FOR_REVIEW'
  | 'ANSWERED_AND_MARKED';

export type AnswerSaveState = 'SAVED' | 'SAVING' | 'PENDING' | 'FAILED';

export type AntiCheatEventType =
  | 'FULLSCREEN_EXIT'
  | 'TAB_SWITCH'
  | 'WINDOW_BLUR'
  | 'AI_ASSISTANT_OR_RESIZE'
  | 'AUTOMATION_DETECTED'
  | 'COPY_ATTEMPT'
  | 'CUT_ATTEMPT'
  | 'PASTE_ATTEMPT'
  | 'RIGHT_CLICK'
  | 'RESTRICTED_SHORTCUT'
  | 'RELOAD_ATTEMPT'
  | 'NAVIGATION_ATTEMPT';

export interface ParticipantProfile {
  id: string;
  fullName: string;
  email: string;
  teamId: string;
  teamName: string;
  memberPosition: 1 | 2 | 3;
}

export interface TeamMemberProgress {
  memberId: string;
  fullName: string;
  memberPosition: 1 | 2 | 3;
  quizStatus: MemberQuizStatus;
  submissionStatus: 'PENDING' | 'SUBMITTED';
}

export interface QuizOverview {
  id: string;
  title: string;
  roomLabel: string;
  quizDateLabel: string;
  startTimeLabel: string;
  endTimeLabel: string;
  durationMinutes: number;
  totalQuestions: number;
  maximumMarks: number;
  negativeMarkingText: string;
  markingSchemeText: string;
  status: QuizLifecycleState;
}

export interface DemoQuestion {
  id: string;
  number: number;
  section: string;
  marks: number;
  prompt: string;
  codeSnippet?: string;
  imageUrl?: string;
  options: { id: string; label: string; text: string }[];
}

export interface AntiCheatLogEntry {
  id: string;
  eventType: AntiCheatEventType;
  timestamp: string;
  detail: string;
}

export interface IndividualResultData {
  participantName: string;
  teamName: string;
  quizTitle: string;
  totalScore: number;
  maximumMarks: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  accuracyPercent: number;
  submissionStatus: 'SUBMITTED' | 'AUTO_SUBMITTED';
}

export interface TeamMemberScoreItem {
  memberPosition: 1 | 2 | 3;
  fullName: string;
  submissionStatus: 'PENDING' | 'SUBMITTED';
  score: number | null;
}

export interface TeamResultData {
  teamName: string;
  teamId: string;
  submittedCount: number;
  completionStatus: 'PENDING' | 'COMPLETED';
  members: TeamMemberScoreItem[];
  teamAverage: number | null;
  rank: number | null;
}

export interface LeaderboardEntry {
  teamId: string;
  teamName: string;
  teamAverage: number;
  completionStatus: 'COMPLETED';
}

export interface RankedLeaderboardEntry extends LeaderboardEntry {
  rank: number;
}

export interface ToastMessage {
  id: string;
  tone: 'info' | 'success' | 'warning' | 'error';
  title: string;
  description?: string;
}
