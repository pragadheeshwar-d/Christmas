export interface ParticipantSessionPayload {
  scope: 'PARTICIPANT_PORTAL';
  credentialId: string;
  memberId: string;
  teamId: string;
  email: string;
  memberPosition: number;
}

export interface AuthenticatedParticipant {
  credentialId: string;
  memberId: string;
  teamId: string;
  email: string;
  fullName: string;
  teamCode: string;
  teamName: string;
  memberPosition: number;
}

declare global {
  namespace Express {
    interface Request {
      participant?: AuthenticatedParticipant;
    }
  }
}
