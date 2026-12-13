export type UserRole = 'PARTICIPANT' | 'ADMIN';
export type TeamStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  team: {
    id: string;
    teamCode: string;
    name: string;
    institution?: string;
    status: TeamStatus;
  } | null;
}

export interface ExamSection {
  id: string;
  name: string;
  slug: string;
  orderIndex: number;
  totalMarks: number;
}

export interface ExamQuestion {
  questionId: string;
  orderIndex: number;
  prompt: string;
  codeSnippet: string | null;
  marks: number;
  section: { id: string; name: string; slug: string };
  options: { id: string; label: string }[];
  selectedOptionId: string | null;
  markedForReview: boolean;
}
