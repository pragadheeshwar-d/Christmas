import { describe, expect, it } from 'vitest';
import {
  formatFileSize,
  normalizeTeamId,
  normalizeWhitespace,
  validateImageFile,
  validateSubmissionForm,
} from './validation';

function makeFile(name: string, type: string, sizeBytes: number): File {
  const content = new Uint8Array(sizeBytes);
  return new File([content], name, { type });
}

describe('validation utilities', () => {
  it('normalizes whitespace and team IDs', () => {
    expect(normalizeWhitespace('  Alice   Bob  ')).toBe('Alice Bob');
    expect(normalizeTeamId('  ctq - 1234 ')).toBe('CTQ-1234');
  });

  it('formats file sizes cleanly', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.00 MB');
  });

  it('rejects missing, invalid-type, empty, and oversized files', () => {
    expect(validateImageFile(null)).toBeDefined();
    expect(validateImageFile(makeFile('doc.pdf', 'application/pdf', 100))).toContain(
      'Unsupported file format',
    );
    expect(validateImageFile(makeFile('empty.png', 'image/png', 0))).toContain('empty');
    expect(
      validateImageFile(makeFile('huge.png', 'image/png', 6 * 1024 * 1024)),
    ).toContain('exceeds');
  });

  it('accepts valid JPG, PNG, and WebP files within limit', () => {
    expect(validateImageFile(makeFile('art.jpg', 'image/jpeg', 1024))).toBeUndefined();
    expect(validateImageFile(makeFile('art.png', 'image/png', 1024))).toBeUndefined();
    expect(validateImageFile(makeFile('art.webp', 'image/webp', 1024))).toBeUndefined();
  });

  it('validates all required fields and preserves prompt formatting', () => {
    const emptyErrors = validateSubmissionForm({
      participantName: '   ',
      rollNo: 'INVALID123',
      teamName: '',
      teamId: '!',
      prompt: '   ',
      imageFile: null,
    });
    expect(emptyErrors.participantName).toBeDefined();
    expect(emptyErrors.rollNo).toContain('shortlisted');
    expect(emptyErrors.teamName).toBeDefined();
    expect(emptyErrors.teamId).toBeDefined();
    expect(emptyErrors.prompt).toBeDefined();
    expect(emptyErrors.imageFile).toBeDefined();

    const validErrors = validateSubmissionForm({
      participantName: 'Deepana R',
      rollNo: '717825p209',
      teamName: 'Snowflakes',
      teamId: 'CTQ-123456',
      prompt: 'Line 1: Cyberpunk Santa 🎄\nLine 2: 8k volumetric lighting',
      imageFile: makeFile('santa.png', 'image/png', 2048),
    });
    expect(Object.keys(validErrors)).toHaveLength(0);
  });
});
