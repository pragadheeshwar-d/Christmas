const DEFAULT_PROD_API_URL = 'https://4000-agriqeemvauvux2ozyjo2icuyu.instabox.tech';

export function resolveApiBase(): string {
  const raw = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');
  if (import.meta.env.PROD && !raw) {
    return DEFAULT_PROD_API_URL;
  }
  return raw;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = resolveApiBase();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const res = await fetch(`${base}${normalizedPath}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error || `Request failed with status ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export interface DashboardApiResponse {
  participant: {
    id: string;
    memberId: string;
    fullName: string;
    email: string;
    memberPosition: number;
  };
  team: {
    id: string;
    teamCode: string;
    name: string;
    status: string;
    members: {
      memberId: string;
      fullName: string;
      memberPosition: 1 | 2 | 3;
      quizStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED';
      submissionStatus: 'PENDING' | 'SUBMITTED';
    }[];
  };
  quiz: {
    id: string;
    title: string;
    description: string;
    durationMinutes: number;
    totalMarks: number;
    totalQuestions: number;
    examStatus: string;
    scheduledStartAt: string | null;
    scheduledEndAt: string | null;
    availability: 'NOT_STARTED' | 'WAITING' | 'ACTIVE' | 'ENDED' | 'COMPLETED';
    canStart: boolean;
    availabilityReason: string;
    resultsPublished: boolean;
    attempt: {
      id: string;
      status: string;
      startedAt: string;
      expiresAt: string;
      submittedAt: string | null;
    } | null;
  } | null;
  teamProgress: {
    completedMembers: number;
    totalMembers: number;
    completionStatus: 'PENDING' | 'COMPLETED';
    teamResultStatus: string;
  };
}

export interface AttemptQuestionDto {
  questionId: string;
  orderIndex: number;
  prompt: string;
  codeSnippet: string | null;
  marks: number;
  section: { id: string; name: string; slug: string };
  options: { id: string; label: string }[];
  selectedOptionId: string | null;
  markedForReview: boolean;
  visited: boolean;
}

export interface AttemptDetailResponse {
  attempt: {
    id: string;
    examId: string;
    examTitle: string;
    status: 'IN_PROGRESS' | 'SUBMITTED' | 'AUTO_SUBMITTED' | 'EVALUATED';
    startedAt: string;
    expiresAt: string;
    serverTime: string;
    remainingSeconds: number;
    submittedAt: string | null;
    submissionReason: string | null;
  };
  questions: AttemptQuestionDto[];
}
