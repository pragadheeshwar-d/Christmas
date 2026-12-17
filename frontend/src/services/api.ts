const TOKEN_STORAGE_KEY = 'ctq_auth_token';

export function resolveApiBase(
  rawUrl = import.meta.env.VITE_API_URL,
  isProd = import.meta.env.PROD
): string {
  const trimmed = (rawUrl ?? '').trim().replace(/\/+$/, '');
  if (isProd && !trimmed) {
    throw new Error(
      'Configuration error: VITE_API_URL is required in production so API requests do not fall back to the frontend origin.'
    );
  }
  return trimmed;
}

export function setAuthToken(token: string | null): void {
  if (typeof sessionStorage === 'undefined') return;
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = resolveApiBase();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const token = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(TOKEN_STORAGE_KEY) : null;

  const res = await fetch(`${base}${normalizedPath}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  return res.json() as Promise<T>;
}

const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export async function apiFetchWithRetry<T>(
  path: string,
  options: RequestInit = {},
  retries = 3
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const maxAttempts = IDEMPOTENT_METHODS.has(method) ? retries : 1;

  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await apiFetch<T>(path, options);
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}
