import { WEB_BASE_URL } from './config';
import { getInstallId } from './install-id';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(`api ${status} ${code}`);
  }
}

/** Finage server (Vercel, apps/web). Requests carry no personal data except what the user explicitly shares. */
export async function api<T>(path: string, body?: unknown, init?: { method?: 'GET' | 'POST'; timeoutMs?: number }): Promise<T> {
  const method = init?.method ?? (body === undefined ? 'GET' : 'POST');
  const res = await fetch(`${WEB_BASE_URL}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'x-finage-install': await getInstallId() },
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    signal: AbortSignal.timeout(init?.timeoutMs ?? 15_000),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(res.status, err?.error ?? 'unknown');
  }
  return (await res.json()) as T;
}
