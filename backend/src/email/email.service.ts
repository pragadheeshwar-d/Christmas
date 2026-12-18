import { prisma } from '../database/prisma.js';
import { env } from '../config/env.js';

export const REGISTRATION_TEMPLATE_KEY = 'registration_confirmation';

export const REGISTRATION_TEMPLATE_VARIABLES = [
  'event_name',
  'team_code',
  'team_name',
  'participant_name',
  'participant_role',
  'participant_roll',
  'participant_department',
  'participant_email',
  'qr_token',
  'qr_image_url',
  'team_lead_name',
  'team_lead_email',
  'member1_name',
  'member1_email',
  'member2_name',
  'member2_email',
  'squad_summary_html',
  'registered_at',
] as const;

export const DEFAULT_REGISTRATION_TEMPLATE = {
  key: REGISTRATION_TEMPLATE_KEY,
  name: 'Team Registration & Participant QR Pass',
  subject: '[{{event_name}}] Official Pass & QR Code — {{team_name}} ({{team_code}})',
  body: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Registration Confirmed</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #cbd5e1;box-shadow:0 12px 32px rgba(15,23,42,0.08);">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#4285F4 0%,#EA4335 33%,#FBBC05 66%,#34A853 100%);"></td>
          </tr>
          <tr>
            <td style="background:#ffffff;padding:26px 28px 20px;border-bottom:1px solid #e2e8f0;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#4285F4;">
                GDGoC KCE &times; {{event_name}}
              </div>
              <h1 style="margin:6px 0 4px;font-size:24px;line-height:1.25;font-weight:800;color:#202124;">
                Official Team Registration Pass
              </h1>
              <p style="margin:0;font-size:14px;color:#5f6368;">
                Team <strong style="color:#202124;">{{team_name}}</strong> &bull; ID: <strong style="color:#1967D2;">{{team_code}}</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;">
              <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">
                Hi <strong>{{participant_name}}</strong>,
              </p>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#334155;">
                Your squad <strong>{{team_name}}</strong> is officially registered for <strong>{{event_name}}</strong>. Below is your personal participant QR pass—keep it handy for event verification and check-in.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border:1px solid #bae6fd;border-radius:14px;margin-bottom:20px;">
                <tr>
                  <td align="center" style="padding:20px;">
                    <div style="font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#0369a1;margin-bottom:10px;">
                      {{participant_role}} QR PASS
                    </div>
                    <img src="{{qr_image_url}}" alt="QR Pass {{qr_token}}" width="180" height="180" style="display:block;width:180px;height:180px;border-radius:12px;border:1px solid #e2e8f0;background:#ffffff;padding:8px;" />
                    <div style="margin-top:12px;font-family:monospace;font-size:14px;font-weight:700;color:#0f172a;letter-spacing:1px;">
                      {{qr_token}}
                    </div>
                    <div style="margin-top:6px;font-size:12px;color:#475569;">
                      {{participant_roll}} &bull; {{participant_department}}
                    </div>
                    <div style="margin-top:8px;font-size:11px;color:#64748b;">
                      Your QR pass PNG (<strong>{{qr_token}}.png</strong>) is also attached to this email.
                    </div>
                  </td>
                </tr>
              </table>

              <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1.2px;color:#475569;margin-bottom:8px;">
                Registered Squad Summary
              </div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin-bottom:20px;">
                {{squad_summary_html}}
              </table>

              <p style="margin:0;font-size:12px;color:#64748b;line-height:1.5;">
                Registered on {{registered_at}} &bull; Status: <strong>Confirmed (Awaiting organizer approval for exam access)</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
              TechXmas 2026 &middot; by GDGoC KCE &bull; Help Santa and Save Christmas
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
};

export interface RegistrationEmailParticipant {
  fullName: string;
  email: string;
  rollNumber: string;
  department: string;
  isCaptain: boolean;
  qrToken: string;
  qrDataUrl: string;
}

export interface EmailRecipientDeliveryResult {
  email: string;
  fullName: string;
  qrToken: string;
  status: 'SENT' | 'SKIPPED' | 'FAILED';
  error?: string;
}

export interface RegistrationEmailDeliverySummary {
  templateKey: string;
  status: 'sent' | 'partial' | 'skipped' | 'failed';
  sentCount: number;
  totalCount: number;
  recipients: EmailRecipientDeliveryResult[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatRegistrationDate(date: Date): string {
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });
}

function renderTemplate(
  template: string,
  vars: Record<string, string>,
  options: { escapeHtmlValues: boolean; rawKeys?: Set<string> }
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    const value = vars[key] ?? '';
    if (!options.escapeHtmlValues || options.rawKeys?.has(key)) {
      return value;
    }
    return escapeHtml(value);
  });
}

export async function ensureRegistrationEmailTemplate() {
  const existing = await prisma.emailTemplate.findUnique({
    where: { key: REGISTRATION_TEMPLATE_KEY },
  });
  if (existing) return existing;

  return prisma.emailTemplate.create({
    data: DEFAULT_REGISTRATION_TEMPLATE,
  });
}

function buildSquadSummaryHtml(members: RegistrationEmailParticipant[]): string {
  return members
    .map((m, idx) => {
      const role = m.isCaptain ? 'Team Lead' : `Member ${idx}`;
      const borderTop = idx > 0 ? 'border-top:1px solid #e2e8f0;' : '';
      return `<tr>
        <td style="padding:10px 14px;${borderTop}font-size:13px;">
          <div style="font-weight:700;color:#0f172a;">${escapeHtml(m.fullName)} <span style="font-size:11px;font-weight:700;color:#0369a1;">(${escapeHtml(role)})</span></div>
          <div style="font-size:12px;color:#475569;margin-top:2px;">${escapeHtml(m.rollNumber)} &bull; ${escapeHtml(m.department)} &bull; ${escapeHtml(m.email)}</div>
        </td>
      </tr>`;
    })
    .join('');
}

async function logEmailDelivery(entry: {
  recipientEmail: string;
  subject: string;
  templateKey: string;
  status: 'SENT' | 'SKIPPED' | 'FAILED';
  error?: string;
  dedupeKey?: string;
}) {
  try {
    await prisma.emailDeliveryLog.create({
      data: {
        recipientEmail: entry.recipientEmail,
        subject: entry.subject,
        templateKey: entry.templateKey,
        status: entry.status,
        error: entry.error ?? null,
        dedupeKey: entry.dedupeKey ?? null,
      },
    });
  } catch (err) {
    console.warn('[email] Failed to write EmailDeliveryLog:', err);
  }
}

export async function sendRegistrationConfirmationEmails(params: {
  teamId: string;
  teamCode: string;
  teamName: string;
  registeredAt: Date;
  apiBaseUrl: string;
  members: Array<RegistrationEmailParticipant & { id?: string }>;
}): Promise<RegistrationEmailDeliverySummary> {
  const template = await ensureRegistrationEmailTemplate();
  const formattedDate = formatRegistrationDate(params.registeredAt);
  const squadSummaryHtml = buildSquadSummaryHtml(params.members);

  const lead = params.members.find((m) => m.isCaptain) ?? params.members[0];
  const nonLeads = params.members.filter((m) => m !== lead);
  const member1 = nonLeads[0] ?? params.members[1] ?? lead;
  const member2 = nonLeads[1] ?? params.members[2] ?? lead;

  const serviceId = env.EMAILJS_SERVICE_ID.trim();
  const templateId = env.EMAILJS_TEMPLATE_ID.trim();
  const publicKey = env.EMAILJS_PUBLIC_KEY.trim();
  const privateKey = env.EMAILJS_PRIVATE_KEY.trim();
  const baseUrl = (env.PUBLIC_API_URL.trim() || params.apiBaseUrl).replace(/\/+$/, '');

  const recipients: EmailRecipientDeliveryResult[] = [];
  const rawKeys = new Set(['squad_summary_html', 'qr_image_url']);
  const targetParticipants = [lead];

  for (const participant of targetParticipants) {
    const qrImageUrl = baseUrl
      ? `${baseUrl}/api/teams/qr/${encodeURIComponent(participant.qrToken)}.png`
      : participant.qrDataUrl;

    const vars: Record<string, string> = {
      event_name: 'TechXmas 2026',
      team_code: params.teamCode,
      team_name: params.teamName,
      participant_name: participant.fullName,
      participant_role: participant.isCaptain ? 'Team Lead' : 'Team Member',
      participant_roll: participant.rollNumber,
      participant_department: participant.department,
      participant_email: participant.email,
      qr_token: participant.qrToken,
      qr_image_url: qrImageUrl,
      team_lead_name: lead.fullName,
      team_lead_email: lead.email,
      member1_name: member1.fullName,
      member1_email: member1.email,
      member2_name: member2.fullName,
      member2_email: member2.email,
      squad_summary_html: squadSummaryHtml,
      registered_at: formattedDate,
    };

    const subject = renderTemplate(template.subject, vars, { escapeHtmlValues: false });
    const htmlContent = renderTemplate(template.body, vars, { escapeHtmlValues: true, rawKeys });
    const dedupeKey = participant.id ? `reg:${params.teamId}:${participant.id}` : undefined;

    if (!serviceId || !templateId || !publicKey) {
      const error = 'EmailJS backend credentials are not configured.';
      await logEmailDelivery({
        recipientEmail: participant.email,
        subject,
        templateKey: template.key,
        status: 'SKIPPED',
        error,
        dedupeKey,
      });
      recipients.push({
        email: participant.email,
        fullName: participant.fullName,
        qrToken: participant.qrToken,
        status: 'SKIPPED',
        error,
      });
      continue;
    }

    const payload: Record<string, unknown> = {
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      ...(privateKey ? { accessToken: privateKey } : {}),
      template_params: {
        to_email: participant.email,
        email: participant.email,
        to_name: participant.fullName,
        subject,
        message_html: htmlContent,
        ...vars,
      },
    };

    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        const error = `EmailJS API error (${response.status}): ${errorText || response.statusText}`;
        await logEmailDelivery({
          recipientEmail: participant.email,
          subject,
          templateKey: template.key,
          status: 'FAILED',
          error,
          dedupeKey,
        });
        recipients.push({
          email: participant.email,
          fullName: participant.fullName,
          qrToken: participant.qrToken,
          status: 'FAILED',
          error,
        });
        continue;
      }

      await logEmailDelivery({
        recipientEmail: participant.email,
        subject,
        templateKey: template.key,
        status: 'SENT',
        dedupeKey,
      });
      recipients.push({
        email: participant.email,
        fullName: participant.fullName,
        qrToken: participant.qrToken,
        status: 'SENT',
      });
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Network error sending email via EmailJS';
      await logEmailDelivery({
        recipientEmail: participant.email,
        subject,
        templateKey: template.key,
        status: 'FAILED',
        error,
        dedupeKey,
      });
      recipients.push({
        email: participant.email,
        fullName: participant.fullName,
        qrToken: participant.qrToken,
        status: 'FAILED',
        error,
      });
    }
  }

  const sentCount = recipients.filter((r) => r.status === 'SENT').length;
  const skippedCount = recipients.filter((r) => r.status === 'SKIPPED').length;
  const totalCount = recipients.length;

  let status: RegistrationEmailDeliverySummary['status'];
  if (sentCount === totalCount && totalCount > 0) {
    status = 'sent';
  } else if (sentCount > 0) {
    status = 'partial';
  } else if (skippedCount === totalCount) {
    status = 'skipped';
  } else {
    status = 'failed';
  }

  return {
    templateKey: template.key,
    status,
    sentCount,
    totalCount,
    recipients,
  };
}
