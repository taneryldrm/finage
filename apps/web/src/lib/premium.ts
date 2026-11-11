import { timingSafeEqual } from 'node:crypto';

import { kv } from './redis';

/**
 * Server copy of the Premium entitlement (docs/11 §2), keyed by the anonymous install id that the app also uses as
 * its RevenueCat app user id. `plan:<installId>` = 'premium' while the entitlement (trial or paid) is active; the key
 * expires with it, so a lapsed subscription falls back to the free quotas even if a webhook is missed.
 */
export const ENTITLEMENT = 'premium';
const GRACE_SECONDS = 3600; // store renewals can land a little after the expiry instant
const INSTALL_RE = /^[0-9a-f-]{16,64}$/i;

export const isInstallId = (id: unknown): id is string => typeof id === 'string' && INSTALL_RE.test(id);

/** Writes (or clears) the plan from an expiry: null = never expires, past = not premium. */
export async function writePlan(install: string, active: boolean, expiresAtMs: number | null) {
  const key = `plan:${install.toLowerCase()}`;
  if (!active || (expiresAtMs !== null && expiresAtMs <= Date.now())) return kv.del(key);
  const ttl = expiresAtMs === null ? undefined : Math.ceil((expiresAtMs - Date.now()) / 1000) + GRACE_SECONDS;
  await kv.set(key, 'premium', ttl);
}

type Subscriber = { subscriber?: { entitlements?: Record<string, { expires_date: string | null; grace_period_expires_date?: string | null }> } };

export const revenueCatConfigured = () => Boolean(process.env.REVENUECAT_SECRET_KEY);

/** Re-reads one subscriber from RevenueCat's REST API (source of truth) and stores the result. */
export async function syncFromRevenueCat(install: string): Promise<'premium' | 'free'> {
  const secret = process.env.REVENUECAT_SECRET_KEY;
  if (!secret) throw new Error('revenuecat_not_configured');
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(install)}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`revenuecat_${res.status}`);
  const e = ((await res.json()) as Subscriber).subscriber?.entitlements?.[ENTITLEMENT];
  if (!e) {
    await writePlan(install, false, null);
    return 'free';
  }
  const ends = [e.expires_date, e.grace_period_expires_date].filter((x): x is string => !!x).map((x) => Date.parse(x));
  const expiresAt = e.expires_date === null ? null : Math.max(...ends);
  await writePlan(install, true, expiresAt);
  return expiresAt === null || expiresAt > Date.now() ? 'premium' : 'free';
}

/** RevenueCat sends the Authorization header exactly as configured in its dashboard. */
export function webhookAuthorized(req: Request) {
  const secret = process.env.REVENUECAT_WEBHOOK_AUTH;
  const got = req.headers.get('authorization') ?? '';
  if (!secret) return false;
  const a = Buffer.from(got);
  return [secret, `Bearer ${secret}`].some((want) => {
    const b = Buffer.from(want);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}
