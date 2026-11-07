import { WEB_BASE_URL } from './config';

/** Finage server (Vercel). Requests carry no personal data except what the user explicitly shares. */
export async function api<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${WEB_BASE_URL}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`api ${path} ${res.status}`);
  return (await res.json()) as T;
}
