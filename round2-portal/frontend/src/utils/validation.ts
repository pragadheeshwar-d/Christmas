import type { SubmissionFormData, ValidationErrors } from '../types/submission';
import { isAllowedRollNo, normalizeRollNo } from './allowlist';

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export function getMaxFileSizeBytes(): number {
  const envMb = Number(import.meta.env.VITE_MAX_FILE_SIZE_MB);
  const maxMb = Number.isFinite(envMb) && envMb > 0 ? envMb : 5;
  return maxMb * 1024 * 1024;
}

export function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeTeamId(value: string): string {
  return value.trim().replace(/\s+/g, '').toUpperCase();
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFile(file: File | null): string | undefined {
  if (!file) {
    return 'Please upload your AI-generated artwork.';
  }

  const hasValidMime = ALLOWED_MIME_TYPES.includes(
    file.type as (typeof ALLOWED_MIME_TYPES)[number],
  );
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

  if (!hasValidMime && !hasValidExt) {
    return 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WebP image.';
  }

  const maxBytes = getMaxFileSizeBytes();
  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return `File size exceeds the ${maxMb} MB limit (${formatFileSize(file.size)} selected).`;
  }

  if (file.size === 0) {
    return 'The selected file is empty.';
  }

  return undefined;
}

export function validateSubmissionForm(data: SubmissionFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  const name = normalizeWhitespace(data.participantName);
  if (!name) {
    errors.participantName = 'Participant name is required.';
  } else if (name.length < 2) {
    errors.participantName = 'Participant name must be at least 2 characters.';
  }

  const rollNo = normalizeRollNo(data.rollNo);
  if (!rollNo) {
    errors.rollNo = 'Roll number is required.';
  } else if (!isAllowedRollNo(rollNo)) {
    errors.rollNo = 'Roll number is not in the Round 2 shortlisted participants list.';
  }

  const teamName = normalizeWhitespace(data.teamName);
  if (!teamName) {
    errors.teamName = 'Team name is required.';
  }

  const teamId = normalizeTeamId(data.teamId);
  if (!teamId) {
    errors.teamId = 'Team ID is required.';
  } else if (!/^[A-Z0-9_-]{3,32}$/.test(teamId)) {
    errors.teamId =
      'Team ID must be 3–32 characters using letters, numbers, hyphens, or underscores.';
  }

  // Preserve original prompt formatting; only check that it is not blank.
  if (!data.prompt.trim()) {
    errors.prompt = 'Please enter the AI generation prompt you used.';
  }

  const fileError = validateImageFile(data.imageFile);
  if (fileError) {
    errors.imageFile = fileError;
  }

  return errors;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idemp-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}
