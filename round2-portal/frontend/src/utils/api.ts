import type { AppsScriptResponse, SubmissionPayload } from '../types/submission';

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Failed to read image file.'));
        return;
      }
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Submits the artwork payload to the Google Apps Script Web App.
 * Uses `text/plain;charset=utf-8` so the browser sends a CORS-simple POST
 * without a preflight OPTIONS request, which Google Apps Script does not handle.
 */
export async function submitToAppsScript(
  payload: SubmissionPayload,
): Promise<AppsScriptResponse> {
  const endpoint = import.meta.env.VITE_APPS_SCRIPT_URL;
  if (!endpoint || endpoint.includes('YOUR_DEPLOYMENT_ID')) {
    throw new Error(
      'Submission endpoint is not configured. Please set VITE_APPS_SCRIPT_URL.',
    );
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}.`);
  }

  let parsed: AppsScriptResponse;
  try {
    parsed = (await response.json()) as AppsScriptResponse;
  } catch {
    throw new Error('Received an invalid response from the submission server.');
  }

  if (!parsed.ok || !parsed.data) {
    throw new Error(parsed.error || 'Submission failed on the server.');
  }

  return parsed;
}
