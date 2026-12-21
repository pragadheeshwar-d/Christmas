/**
 * Google Apps Script — Send TechXmas 2026 Participation Certificates from Google Sheets + Drive
 *
 * Setup:
 * 1. Upload the `certificates` folder (containing all 131 .png files and manifest.csv) to Google Drive.
 * 2. In Google Sheets, import `certificates/manifest.csv` (File -> Import -> Upload -> manifest.csv).
 * 3. Go to Extensions -> Apps Script, paste this entire script, and click Save.
 * 4. (Optional) Set CERTIFICATES_FOLDER_ID below to the Google Drive folder ID containing the PNGs.
 *    If left empty, the script automatically looks for a Drive folder named "certificates".
 * 5. Reload the Google Sheet -> use the "TechXmas Certificates" menu at the top,
 *    OR run `sendTestCertificateMail` / `sendAllCertificates` directly from the Apps Script editor.
 */

const EVENT_TITLE = 'TechXmas 2026';
const SENDER_NAME = 'GDGoC KCE - TechXmas 2026';
const SUPPORT_EMAIL = 'gdgoc@kce.ac.in';
const TEST_EMAIL_OVERRIDE = 'pragadheesh06112007@gmail.com';

// Paste the Google Drive Folder ID of your uploaded `certificates` folder,
// or leave '' to auto-find a folder named "certificates" in your Drive.
const CERTIFICATES_FOLDER_ID = '';
const CERTIFICATES_FOLDER_NAME = 'certificates';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('TechXmas Certificates')
    .addItem('Send Test Mail (To ' + TEST_EMAIL_OVERRIDE + ')', 'sendTestCertificateMail')
    .addItem('Send Certificates to All Attendees', 'sendAllCertificates')
    .addToUi();
}

function sendTestCertificateMail() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const rows = getCertificateRows_(sheet);
  if (rows.length === 0) {
    throw new Error('No certificate rows found in the active sheet.');
  }

  const recipient = TEST_EMAIL_OVERRIDE || Session.getActiveUser().getEmail();
  if (!recipient) {
    throw new Error('Could not detect your email. Set TEST_EMAIL_OVERRIDE at the top of the script.');
  }

  const fileMap = getDriveFileMap_();
  const sample = rows[0];
  const attachment = getAttachmentBlob_(fileMap, sample);

  const subject = '[TEST] [' + EVENT_TITLE + '] Your Certificate of Participation (' + sample.credentialId + ')';
  const htmlBody = buildCertificateEmailHtml_(sample);

  GmailApp.sendEmail(recipient, subject, 'Your email client does not support HTML.', {
    name: SENDER_NAME,
    htmlBody: htmlBody,
    attachments: attachment ? [attachment] : [],
  });

  Logger.log('Test certificate email sent to: ' + recipient + ' (attached: ' + (attachment ? attachment.getName() : 'NONE') + ')');
}

function sendAllCertificates() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    throw new Error('No certificate rows found in the active sheet.');
  }

  const headers = values[0].map((h) => String(h).trim());
  const statusCol = ensureStatusColumn_(sheet, headers);
  const rows = getCertificateRows_(sheet);
  const fileMap = getDriveFileMap_();

  let sentCount = 0;

  for (const r of rows) {
    if (String(r.status || '').trim() === 'SENT') {
      continue;
    }

    const attachment = getAttachmentBlob_(fileMap, r);
    if (!attachment) {
      sheet.getRange(r.rowNumber, statusCol).setValue('FAILED: Missing file ' + (r.pngFile || r.svgFile));
      continue;
    }

    const subject = '[' + EVENT_TITLE + '] Your Certificate of Participation (' + r.credentialId + ')';
    const htmlBody = buildCertificateEmailHtml_(r);

    try {
      GmailApp.sendEmail(r.email, subject, 'Your email client does not support HTML.', {
        name: SENDER_NAME,
        htmlBody: htmlBody,
        attachments: [attachment],
      });
      sheet.getRange(r.rowNumber, statusCol).setValue('SENT');
      sentCount++;
      Utilities.sleep(350);
    } catch (err) {
      sheet.getRange(r.rowNumber, statusCol).setValue('FAILED: ' + err.message);
    }
  }

  Logger.log('Sent certificates to ' + sentCount + ' participants.');
}

function getDriveFileMap_() {
  let folder = null;
  if (CERTIFICATES_FOLDER_ID) {
    folder = DriveApp.getFolderById(CERTIFICATES_FOLDER_ID);
  } else {
    const folders = DriveApp.getFoldersByName(CERTIFICATES_FOLDER_NAME);
    if (folders.hasNext()) {
      folder = folders.next();
    }
  }

  if (!folder) {
    throw new Error(
      'Could not find the Google Drive folder. Upload the "certificates" folder to Drive or set CERTIFICATES_FOLDER_ID.'
    );
  }

  const map = {};
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    map[f.getName()] = f;
  }
  return map;
}

function getAttachmentBlob_(fileMap, row) {
  const name = row.pngFile || row.svgFile;
  if (name && fileMap[name]) {
    return fileMap[name].getBlob();
  }
  if (row.svgFile && fileMap[row.svgFile]) {
    return fileMap[row.svgFile].getBlob();
  }
  return null;
}

function getCertificateRows_(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    return [];
  }

  const headers = values[0].map((h) => String(h).trim());
  const idx = (name) => headers.indexOf(name);

  const iName = idx('ParticipantName');
  const iEmail = idx('Email');
  const iTeamName = idx('TeamName');
  const iTeamCode = idx('TeamCode');
  const iCertNum = idx('CertificateNumber');
  const iCredId = idx('CredentialId');
  const iVerifyUrl = idx('VerifyUrl');
  const iSvgFile = idx('SvgFile');
  const iPngFile = idx('PngFile');
  const iStatus = idx('Status');

  if (iName === -1 || iEmail === -1 || iCredId === -1) {
    throw new Error('Missing required columns (ParticipantName, Email, CredentialId). Import certificates/manifest.csv.');
  }

  const list = [];
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const email = String(row[iEmail] || '').trim();
    if (!email) continue;

    list.push({
      rowNumber: r + 1,
      name: String(row[iName] || '').trim(),
      email: email,
      teamName: iTeamName !== -1 ? String(row[iTeamName] || '').trim() : '',
      teamCode: iTeamCode !== -1 ? String(row[iTeamCode] || '').trim() : '',
      certNumber: iCertNum !== -1 ? String(row[iCertNum] || '').trim() : '',
      credentialId: String(row[iCredId] || '').trim(),
      verifyUrl: iVerifyUrl !== -1 ? String(row[iVerifyUrl] || '').trim() : '',
      svgFile: iSvgFile !== -1 ? String(row[iSvgFile] || '').trim() : '',
      pngFile: iPngFile !== -1 ? String(row[iPngFile] || '').trim() : '',
      status: iStatus !== -1 ? String(row[iStatus] || '').trim() : '',
    });
  }
  return list;
}

function ensureStatusColumn_(sheet, headers) {
  const existing = headers.indexOf('Status');
  if (existing !== -1) {
    return existing + 1;
  }
  const newCol = headers.length + 1;
  sheet.getRange(1, newCol).setValue('Status');
  return newCol;
}

function buildCertificateEmailHtml_(r) {
  const name = escapeHtml_(r.name);
  const teamName = escapeHtml_(r.teamName);
  const teamCode = escapeHtml_(r.teamCode);
  const certNum = escapeHtml_(r.certNumber);
  const credId = escapeHtml_(r.credentialId);
  const verifyUrl = escapeHtml_(r.verifyUrl);

  return (
    '<!DOCTYPE html>' +
    '<html><body style="margin:0;padding:0;background:#f4f6f9;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f6f9;padding:24px 12px;">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">' +
    '<tr><td style="background:#1e1e1e;padding:22px 28px;color:#ffffff;">' +
    '<div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#f9ab00;font-weight:700;">GDGoC KCE &times; TechXmas 2026</div>' +
    '<h1 style="margin:6px 0 0 0;font-size:22px;line-height:1.3;color:#ffffff;">Certificate of Participation</h1>' +
    '</td></tr>' +
    '<tr><td style="padding:26px 28px;font-size:15px;line-height:1.6;">' +
    '<p style="margin-top:0;">Hi <strong>' + name + '</strong>,</p>' +
    '<p>Thank you for participating in <strong>TechXmas 2026</strong>' +
    (teamName ? ' (Team: <strong>' + teamName + '</strong> &middot; <code>' + teamCode + '</code>)' : '') +
    ' held on December 20, 2026 at KCE Campus.</p>' +
    '<p>Your Certificate of Participation is attached to this email.</p>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin:18px 0;">' +
    '<tr><td style="padding:14px 16px;font-size:13px;line-height:1.6;">' +
    '<div><strong>Certificate Number:</strong> ' + certNum + '</div>' +
    '<div><strong>Credential ID:</strong> ' + credId + '</div>' +
    '<div><strong>Verify Online:</strong> <a href="' + verifyUrl + '" style="color:#4285f4;font-weight:700;">' + verifyUrl + '</a></div>' +
    '</td></tr></table>' +
    '<p style="margin-bottom:0;">Warm regards,<br/><strong>Organizers, GDGoC KCE</strong><br/>' +
    '<span style="font-size:12px;color:#6b7280;">Support: ' + SUPPORT_EMAIL + '</span></p>' +
    '</td></tr></table></td></tr></table></body></html>'
  );
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
