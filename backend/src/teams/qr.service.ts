import crypto from 'crypto';
import QRCode from 'qrcode';

export interface ParticipantQrInput {
  teamCode: string;
  teamName: string;
  slotIndex: number;
  fullName: string;
  email: string;
  rollNumber: string;
  department: string;
  isCaptain: boolean;
}

export interface GeneratedParticipantQr {
  qrToken: string;
  qrPayload: string;
  qrDataUrl: string;
  qrGeneratedAt: Date;
}

export function generateParticipantQrToken(teamCode: string, slotIndex: number): string {
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${teamCode}-P${slotIndex}-${rand}`;
}

export function buildParticipantQrPayload(
  input: ParticipantQrInput,
  qrToken: string
): string {
  return JSON.stringify({
    event: 'TechXmas 2026 · by GDGoC KCE',
    qrToken,
    teamCode: input.teamCode,
    teamName: input.teamName,
    name: input.fullName,
    email: input.email,
    rollNumber: input.rollNumber,
    department: input.department,
    role: input.isCaptain ? 'TEAM_LEAD' : 'MEMBER',
  });
}

export async function generateParticipantQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    type: 'image/png',
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });
}

export async function createParticipantQrPass(
  input: ParticipantQrInput
): Promise<GeneratedParticipantQr> {
  const qrToken = generateParticipantQrToken(input.teamCode, input.slotIndex);
  const qrPayload = buildParticipantQrPayload(input, qrToken);
  const qrDataUrl = await generateParticipantQrDataUrl(qrPayload);

  return {
    qrToken,
    qrPayload,
    qrDataUrl,
    qrGeneratedAt: new Date(),
  };
}

export function extractPngBase64FromDataUrl(dataUrl: string | null | undefined): string | null {
  if (!dataUrl) return null;
  const prefix = 'data:image/png;base64,';
  if (!dataUrl.startsWith(prefix)) return null;
  return dataUrl.slice(prefix.length);
}
