import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma.js';

export const certificatesRouter = Router();

interface CertificateQrRow {
  participant_name: string;
  team_name: string | null;
  team_code: string | null;
  certificate_number: string;
  credential_id: string;
  verify_url: string;
  created_at: Date;
}

/**
 * GET /api/certificates/verify?code=CTQ26-...
 * Also supports GET /api/certificates/verify/:code
 * Matches either credential_id or certificate_number (case-insensitive).
 */
async function handleVerify(req: Request, res: Response, next: NextFunction) {
  try {
    const rawCode =
      (typeof req.params.code === 'string' && req.params.code) ||
      (typeof req.query.code === 'string' && req.query.code) ||
      (typeof req.query.credentialId === 'string' && req.query.credentialId) ||
      (typeof req.query.id === 'string' && req.query.id) ||
      '';

    const code = rawCode.trim().toUpperCase();
    if (!code || code.length > 64) {
      res.status(400).json({
        verified: false,
        error: 'Please provide a valid Credential ID or Certificate Number.',
      });
      return;
    }

    const rows = await prisma.$queryRaw<CertificateQrRow[]>`
      SELECT
        participant_name,
        team_name,
        team_code,
        certificate_number,
        credential_id,
        verify_url,
        created_at
      FROM certificate_qrs
      WHERE UPPER(credential_id) = ${code}
         OR UPPER(certificate_number) = ${code}
      LIMIT 1
    `;

    if (!rows || rows.length === 0) {
      res.status(404).json({
        verified: false,
        error: 'No certificate found matching this Credential ID or Certificate Number.',
      });
      return;
    }

    const cert = rows[0];
    res.json({
      verified: true,
      certificate: {
        participantName: cert.participant_name,
        teamName: cert.team_name,
        teamCode: cert.team_code,
        certificateNumber: cert.certificate_number,
        credentialId: cert.credential_id,
        verifyUrl: cert.verify_url,
        eventName: 'TechXmas 2026',
        eventTagline: 'Help Santa and Save Christmas',
        eventDate: 'December 20, 2026',
        eventVenue: 'KCE Campus',
        issuer: 'Organizers, GDGoC KCE',
        issuedAt: cert.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

certificatesRouter.get('/verify', handleVerify);
certificatesRouter.get('/verify/:code', handleVerify);
