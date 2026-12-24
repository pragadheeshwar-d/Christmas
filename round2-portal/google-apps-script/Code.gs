/**
 * TechXmas 2026 — Round 2 AI Image Generation Challenge
 * Google Apps Script Serverless Submission Handler
 *
 * Script Properties required:
 *   ROOT_FOLDER_ID : Google Drive Folder ID for "TechXmas-2026-Round-2"
 *   MAX_FILE_SIZE_MB (optional, defaults to 5)
 */

const EVENT_NAME = 'TechXmas 2026';
const ROUND_NUMBER = 2;
const DEFAULT_MAX_FILE_SIZE_MB = 5;
const METADATA_FILENAME = 'submissions.json';

var ALLOWED_ROLL_NUMBERS = {
  '717825P209': true, '717825P223': true, '717825P244': true, '717825F357': true,
  '717825F143': true, '717825F150': true, '717825F148': true, '717825F159': true,
  '717825F117': true, '717825F336': true, '717825F110': true, '717825F132': true,
  '717825F210': true, '717825F228': true, '717825F212': true, '717825F204': true,
  '717825I361': true, '717825L262': true, '717825I204': true, '717825I207': true,
  '717825I238': true, '717825F157': true, '717825F135': true, '717825F130': true,
  '717825P243': true, '717825P260': true, '717825P235': true, '717825F147': true,
  '717825F131': true, '717825F207': true, '717825F243': true, '717825F359': true,
  '717825I348': true, '717825P202': true, '717825P206': true, '717825P103': true,
  '717825F349': true, '717825F225': true, '717825F253': true, '717825P162': true,
  '717825P259': true, '717825P148': true, '717825P134': true, '717825P136': true,
  '717825P131': true, '717825P213': true, '717825P238': true, '717825P231': true,
  '717825F328': true, '717825F304': true, '717825F334': true, '717825Y109': true,
  '717825Y105': true, '717825Y155': true, '717825P261': true, '717825P219': true,
  '717825L356': true, '717825P132': true, '717825P163': true, '717825P204': true,
};

/**
 * Handles CORS-simple POST requests (Content-Type: text/plain;charset=utf-8).
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Empty request body.' });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' });
    }

    var validationError = validatePayload_(payload);
    if (validationError) {
      return jsonResponse({ ok: false, error: validationError });
    }

    var props = PropertiesService.getScriptProperties();
    var rootFolderId = props.getProperty('ROOT_FOLDER_ID');
    if (!rootFolderId) {
      return jsonResponse({
        ok: false,
        error: 'Server configuration error: ROOT_FOLDER_ID is not set.',
      });
    }

    var maxMb = Number(props.getProperty('MAX_FILE_SIZE_MB')) || DEFAULT_MAX_FILE_SIZE_MB;
    var maxBytes = maxMb * 1024 * 1024;

    var bytes = Utilities.base64Decode(payload.imageBase64);
    if (!bytes || bytes.length === 0) {
      return jsonResponse({ ok: false, error: 'Uploaded image is empty.' });
    }
    if (bytes.length > maxBytes) {
      return jsonResponse({
        ok: false,
        error: 'Image exceeds the ' + maxMb + ' MB size limit.',
      });
    }

    var detectedExt = detectImageExtension_(bytes);
    if (!detectedExt) {
      return jsonResponse({
        ok: false,
        error: 'Invalid image file signature. Only JPG, PNG, and WebP are allowed.',
      });
    }

    var teamId = normalizeTeamId_(payload.teamId);
    var participantName = normalizeWhitespace_(payload.participantName);
    var rollNo = normalizeRollNo_(payload.rollNo);
    var teamName = normalizeWhitespace_(payload.teamName);
    var idempotencyKey = String(payload.idempotencyKey || '').trim();

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
      var rootFolder = DriveApp.getFolderById(rootFolderId);
      var teamFolder = getOrCreateSubfolder_(rootFolder, teamId);

      // Load existing submissions.json if present
      var metadataFile = findFileByName_(teamFolder, METADATA_FILENAME);
      var metadata = {
        event: EVENT_NAME,
        round: ROUND_NUMBER,
        teamId: teamId,
        teamName: teamName,
        submissions: [],
      };

      if (metadataFile) {
        try {
          var existingJson = JSON.parse(metadataFile.getBlob().getDataAsString('UTF-8'));
          if (existingJson && Array.isArray(existingJson.submissions)) {
            metadata = existingJson;
          }
        } catch (readErr) {
          // Preserve corrupted file by backing it up before continuing
          metadataFile.setName('submissions.backup.' + Date.now() + '.json');
          metadataFile = null;
        }
      }

      // Idempotent retry check
      if (idempotencyKey) {
        for (var i = 0; i < metadata.submissions.length; i++) {
          if (metadata.submissions[i].idempotencyKey === idempotencyKey) {
            var existing = metadata.submissions[i];
            return jsonResponse({
              ok: true,
              data: {
                submissionId: existing.submissionId,
                participantName: existing.participantName,
                teamName: existing.teamName,
                teamId: existing.teamId,
                submittedAt: existing.submittedAt,
                filename: existing.imageFilename,
              },
            });
          }
        }
      }

      // Mandatory naming convention: TEAM_ID_PARTICIPANT_NAME.extension
      var safeParticipant = sanitizeFilenamePart_(participantName);
      var baseFilename = teamId + '_' + safeParticipant;
      var targetFilename = resolveUniqueFilename_(teamFolder, baseFilename, detectedExt);

      var mimeType = extensionToMime_(detectedExt);
      var blob = Utilities.newBlob(bytes, mimeType, targetFilename);
      var createdFile = teamFolder.createFile(blob);

      var submissionId = 'SUB-' + Utilities.getUuid().slice(0, 8).toUpperCase();
      var submittedAt = new Date().toISOString();

      var entry = {
        submissionId: submissionId,
        idempotencyKey: idempotencyKey || null,
        participantName: participantName,
        rollNo: rollNo,
        teamName: teamName,
        teamId: teamId,
        prompt: String(payload.prompt),
        originalFilename: String(payload.originalFilename || targetFilename),
        imageFilename: targetFilename,
        mimeType: mimeType,
        fileSize: bytes.length,
        submittedAt: submittedAt,
        status: 'completed',
      };

      metadata.teamName = teamName;
      metadata.submissions.push(entry);

      var updatedJson = JSON.stringify(metadata, null, 2);
      try {
        if (metadataFile) {
          metadataFile.setContent(updatedJson);
        } else {
          teamFolder.createFile(METADATA_FILENAME, updatedJson, MimeType.PLAIN_TEXT);
        }
      } catch (metaErr) {
        // Roll back created image if metadata write fails
        createdFile.setTrashed(true);
        throw metaErr;
      }

      return jsonResponse({
        ok: true,
        data: {
          submissionId: submissionId,
          participantName: participantName,
          teamName: teamName,
          teamId: teamId,
          submittedAt: submittedAt,
          filename: targetFilename,
        },
      });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: 'Unexpected server error: ' + (err && err.message ? err.message : String(err)),
    });
  }
}

function validatePayload_(payload) {
  if (!payload || typeof payload !== 'object') return 'Invalid payload.';
  if (!normalizeWhitespace_(payload.participantName)) return 'Participant name is required.';
  var rollNo = normalizeRollNo_(payload.rollNo);
  if (!rollNo || !ALLOWED_ROLL_NUMBERS[rollNo]) {
    return 'Roll number is not in the Round 2 shortlisted participants list.';
  }
  if (!normalizeWhitespace_(payload.teamName)) return 'Team name is required.';
  var teamId = normalizeTeamId_(payload.teamId);
  if (!teamId || !/^[A-Z0-9_-]{3,32}$/.test(teamId)) {
    return 'Valid Team ID is required.';
  }
  if (!payload.prompt || !String(payload.prompt).trim()) {
    return 'AI generation prompt is required.';
  }
  if (!payload.imageBase64 || typeof payload.imageBase64 !== 'string') {
    return 'Image data is required.';
  }
  return null;
}

function normalizeWhitespace_(val) {
  return String(val || '').trim().replace(/\s+/g, ' ');
}

function normalizeTeamId_(val) {
  return String(val || '').trim().replace(/\s+/g, '').toUpperCase();
}

function normalizeRollNo_(val) {
  return String(val || '')
    .trim()
    .replace(/@kce\.ac\.in$/i, '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

function sanitizeFilenamePart_(val) {
  return String(val || 'Participant')
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64) || 'Participant';
}

function getOrCreateSubfolder_(parentFolder, name) {
  var folders = parentFolder.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parentFolder.createFolder(name);
}

function findFileByName_(folder, filename) {
  var files = folder.getFilesByName(filename);
  return files.hasNext() ? files.next() : null;
}

function resolveUniqueFilename_(folder, baseName, ext) {
  var candidate = baseName + '.' + ext;
  if (!findFileByName_(folder, candidate)) {
    return candidate;
  }
  var counter = 2;
  while (counter < 100) {
    var nextCandidate = baseName + '_' + counter + '.' + ext;
    if (!findFileByName_(folder, nextCandidate)) {
      return nextCandidate;
    }
    counter++;
  }
  return baseName + '_' + Date.now() + '.' + ext;
}

/**
 * Validates magic bytes for JPEG, PNG, and WebP.
 */
function detectImageExtension_(bytes) {
  if (bytes.length < 12) return null;
  var b = bytes.map(function (x) {
    return x < 0 ? x + 256 : x;
  });

  // JPEG: FF D8 FF
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47 &&
    b[4] === 0x0d &&
    b[5] === 0x0a &&
    b[6] === 0x1a &&
    b[7] === 0x0a
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50
  ) {
    return 'webp';
  }
  return null;
}

function extensionToMime_(ext) {
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
