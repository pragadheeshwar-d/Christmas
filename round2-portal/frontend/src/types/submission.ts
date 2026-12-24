export interface SubmissionFormData {
  participantName: string;
  rollNo: string;
  teamName: string;
  teamId: string;
  prompt: string;
  imageFile: File | null;
}

export interface ValidationErrors {
  participantName?: string;
  rollNo?: string;
  teamName?: string;
  teamId?: string;
  prompt?: string;
  imageFile?: string;
}

export interface SubmissionPayload {
  idempotencyKey: string;
  participantName: string;
  rollNo: string;
  teamName: string;
  teamId: string;
  prompt: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  imageBase64: string;
}

export interface SubmissionSuccessData {
  submissionId: string;
  participantName: string;
  teamName: string;
  teamId: string;
  submittedAt: string;
  filename: string;
}

export interface AppsScriptResponse {
  ok: boolean;
  data?: SubmissionSuccessData;
  error?: string;
}
