import { kv } from './redis';

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

export const json = (data: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(data, { status, headers });

/** Wraps a handler: HttpError → JSON error; anything else → 500 without leaking details or bodies. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.code, message: e.message }, e.status);
      console.error('[api]', e instanceof Error ? e.name + ': ' + e.message : 'unknown');
      return json({ error: 'internal' }, 500);
    }
  };
}

export async function readJson(req: Request, maxBytes = 32_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, 'too_large');
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, 'bad_json');
  }
}

const INSTALL_RE = /^[0-9a-f-]{16,64}$/i;

/** Anonymous install id (docs/05 §8). No personal data. */
export function installId(req: Request, required = true): string | null {
  const id = req.headers.get('x-finage-install');
  if (id && INSTALL_RE.test(id)) return id.toLowerCase();
  if (required) throw new HttpError(401, 'install_id_required');
  return null;
}

export const clientIp = (req: Request) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';

/** Fixed-window limits: per minute and per day (docs/05 §8: 10/min, 200/day). */
export async function rateLimit(subject: string, perMinute = 10, perDay = 200) {
  const now = new Date();
  const minute = Math.floor(now.getTime() / 60_000);
  const day = now.toISOString().slice(0, 10);
  const [m, d] = await Promise.all([
    kv.incr(`rl:m:${subject}:${minute}`, 70),
    kv.incr(`rl:d:${subject}:${day}`, 90_000),
  ]);
  if (m > perMinute || d > perDay) throw new HttpError(429, 'rate_limited', 'Çok fazla istek. Biraz sonra tekrar dene.');
}
