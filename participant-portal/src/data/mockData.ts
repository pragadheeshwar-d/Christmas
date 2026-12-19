import {
  DemoQuestion,
  IndividualResultData,
  ParticipantProfile,
  QuizOverview,
  TeamMemberProgress,
  TeamMemberScoreItem,
} from '../types/portal';

/**
 * DESIGN-PHASE DEMONSTRATION DATA ONLY.
 * Clearly separated from production records; will be replaced by backend APIs in later phases.
 */
export const DEMO_TEAM_MEMBERS_PROFILES: ParticipantProfile[] = [
  {
    id: 'demo-member-1',
    fullName: 'Arjun K',
    email: 'arjun@kce.ac.in',
    teamId: 'CTQ-XMAS26',
    teamName: 'SnowCoders (Demo)',
    memberPosition: 1,
  },
  {
    id: 'demo-member-2',
    fullName: 'Priya S',
    email: 'priya@kce.ac.in',
    teamId: 'CTQ-XMAS26',
    teamName: 'SnowCoders (Demo)',
    memberPosition: 2,
  },
  {
    id: 'demo-member-3',
    fullName: 'Karthik R',
    email: 'karthik@kce.ac.in',
    teamId: 'CTQ-XMAS26',
    teamName: 'SnowCoders (Demo)',
    memberPosition: 3,
  },
];

export const DEMO_PARTICIPANT: ParticipantProfile = DEMO_TEAM_MEMBERS_PROFILES[0];

export const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 'q1',
    number: 1,
    section: 'APIs & HTTP Status',
    marks: 20,
    prompt: "Santa's sleigh navigation API returns HTTP status 429 on Christmas Eve. What happened?",
    options: [
      { id: 'q1-a', label: 'A', text: 'Too Many Requests (Rate Limited)' },
      { id: 'q1-b', label: 'B', text: 'Sleigh Payload Too Large' },
      { id: 'q1-c', label: 'C', text: 'Unauthorized Elf Token' },
      { id: 'q1-d', label: 'D', text: 'North Pole Gateway Timeout' },
    ],
  },
  {
    id: 'q2',
    number: 2,
    section: 'Git & Version Control',
    marks: 20,
    prompt: "In Git, which command safely creates and switches to a new branch named 'save-christmas'?",
    options: [
      { id: 'q2-a', label: 'A', text: 'git branch save-christmas' },
      { id: 'q2-b', label: 'B', text: 'git checkout -b save-christmas' },
      { id: 'q2-c', label: 'C', text: 'git merge -n save-christmas' },
      { id: 'q2-d', label: 'D', text: 'git init save-christmas' },
    ],
  },
  {
    id: 'q3',
    number: 3,
    section: 'Algorithms & Complexity',
    marks: 20,
    prompt:
      'An elf sorts 1,024 gift boxes using Binary Search. What is the maximum number of comparisons needed in the worst case?',
    options: [
      { id: 'q3-a', label: 'A', text: '8' },
      { id: 'q3-b', label: 'B', text: '10' },
      { id: 'q3-c', label: 'C', text: '12' },
      { id: 'q3-d', label: 'D', text: '32' },
    ],
  },
  {
    id: 'q4',
    number: 4,
    section: 'Google Web Technologies',
    marks: 20,
    prompt:
      'Which Google Cloud / Web technology lets a web app work offline even in a North Pole snowstorm?',
    options: [
      { id: 'q4-a', label: 'A', text: 'WebSockets' },
      { id: 'q4-b', label: 'B', text: 'Service Workers (PWA)' },
      { id: 'q4-c', label: 'C', text: 'CORS Preflight' },
      { id: 'q4-d', label: 'D', text: 'GraphQL Subscriptions' },
    ],
  },
  {
    id: 'q5',
    number: 5,
    section: 'JavaScript Output Tracing',
    marks: 20,
    prompt: 'What is the output of [1, 2, 3].map(x => x * 2).filter(x => x > 3) in JavaScript?',
    codeSnippet: `const result = [1, 2, 3].map(x => x * 2).filter(x => x > 3);\nconsole.log(result);`,
    options: [
      { id: 'q5-a', label: 'A', text: '[2, 4, 6]' },
      { id: 'q5-b', label: 'B', text: '[4, 6]' },
      { id: 'q5-c', label: 'C', text: '[6]' },
      { id: 'q5-d', label: 'D', text: '[3, 6]' },
    ],
  },
];

export const DEMO_QUIZ_OVERVIEW: QuizOverview = {
  id: 'demo-quiz-ctq-2026',
  title: 'TechXmas 2026 — Round 1 Online Qualifier (Demo)',
  roomLabel: 'Online Qualifier Arena',
  quizDateLabel: 'Configured by Organizer',
  startTimeLabel: 'Configured Start Window',
  endTimeLabel: 'Configured End Window',
  durationMinutes: 40,
  totalQuestions: DEMO_QUESTIONS.length,
  maximumMarks: DEMO_QUESTIONS.reduce((sum, q) => sum + q.marks, 0),
  negativeMarkingText: 'As configured by organizer',
  markingSchemeText: 'As configured per question',
  status: 'ACTIVE',
};

export const DEMO_TEAM_PROGRESS: TeamMemberProgress[] = [
  {
    memberId: 'demo-member-1',
    fullName: 'Arjun K',
    memberPosition: 1,
    quizStatus: 'NOT_STARTED',
    submissionStatus: 'PENDING',
  },
  {
    memberId: 'demo-member-2',
    fullName: 'Priya S',
    memberPosition: 2,
    quizStatus: 'SUBMITTED',
    submissionStatus: 'SUBMITTED',
  },
  {
    memberId: 'demo-member-3',
    fullName: 'Karthik R',
    memberPosition: 3,
    quizStatus: 'IN_PROGRESS',
    submissionStatus: 'PENDING',
  },
];

export const DEMO_INDIVIDUAL_RESULT: IndividualResultData = {
  participantName: DEMO_PARTICIPANT.fullName,
  teamName: DEMO_PARTICIPANT.teamName,
  quizTitle: DEMO_QUIZ_OVERVIEW.title,
  totalScore: 80,
  maximumMarks: DEMO_QUIZ_OVERVIEW.maximumMarks,
  correctAnswers: 4,
  incorrectAnswers: 1,
  unansweredQuestions: 0,
  accuracyPercent: 80,
  submissionStatus: 'SUBMITTED',
};

export const DEMO_TEAM_MEMBERS_PENDING: TeamMemberScoreItem[] = [
  { memberPosition: 1, fullName: 'Arjun K', submissionStatus: 'SUBMITTED', score: 80 },
  { memberPosition: 2, fullName: 'Priya S', submissionStatus: 'SUBMITTED', score: 90 },
  { memberPosition: 3, fullName: 'Karthik R', submissionStatus: 'PENDING', score: null },
];

export const DEMO_TEAM_MEMBERS_COMPLETED: TeamMemberScoreItem[] = [
  { memberPosition: 1, fullName: 'Arjun K', submissionStatus: 'SUBMITTED', score: 80 },
  { memberPosition: 2, fullName: 'Priya S', submissionStatus: 'SUBMITTED', score: 90 },
  { memberPosition: 3, fullName: 'Karthik R', submissionStatus: 'SUBMITTED', score: 75 },
];
