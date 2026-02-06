export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(params: { status: number; message: string; details?: unknown }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.details = params.details;
  }
}

function getApiBaseUrl(): string {
  const meta = import.meta as unknown as { env?: { VITE_API_BASE_URL?: string } };
  const fromEnv = meta.env?.VITE_API_BASE_URL;
  return (fromEnv && fromEnv.trim()) || 'http://localhost:8080';
}

function getToken(): string | null {
  return localStorage.getItem('auth_token');
}

function buildUrl(path: string, query?: Record<string, string | number | boolean | undefined | null>): string {
  const base = getApiBaseUrl().replace(/\/+$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${base}${p}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

export async function apiRequest<TResponse>(params: {
  method: HttpMethod;
  path: string;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  auth?: boolean;
}): Promise<TResponse> {
  const url = buildUrl(params.path, params.query);

  const headers: Record<string, string> = {
    Accept: 'application/json'
  };

  if (params.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (params.auth !== false) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method: params.method,
    headers,
    body: params.body === undefined ? undefined : JSON.stringify(params.body)
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const messageFromPayload =
      payload && typeof payload === 'object' && 'message' in payload ? (payload as { message?: unknown }).message : undefined;
    const message = (typeof messageFromPayload === 'string' ? messageFromPayload : res.statusText) || 'Request failed';
    throw new ApiError({ status: res.status, message, details: payload });
  }

  return payload as TResponse;
}
