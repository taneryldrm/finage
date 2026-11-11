import { HttpError } from './http';
import { kv } from './redis';

/** Monthly AI quotas (docs/11 §3). Kept in sync with apps/mobile/src/features/premium/store.ts QUOTAS. */
export const QUOTAS = {
  free: { nl: 15, receipt: 3, ask: 30, buy: 1 },
  premium: { nl: 1000, receipt: 300, ask: 300, buy: 100 }, // fair use
} as const;
export type QuotaKind = keyof (typeof QUOTAS)['free'];
export type Plan = 'free' | 'premium';

/**
 * Plan comes from the server, never from the client. `plan:<installId>` is written from RevenueCat by
 * lib/premium.ts (POST /api/premium/sync and the webhook) and expires with the entitlement; trial counts as premium.
 */
export async function planOf(install: string): Promise<Plan> {
  return (await kv.get<Plan>(`plan:${install}`)) === 'premium' ? 'premium' : 'free';
}

const monthKey = () => new Date().toISOString().slice(0, 7); // calendar month (docs/11 §3)
const TTL = 40 * 24 * 3600; // docs/10 §2: counters live 40 days

export async function quotaStatus(install: string) {
  const plan = await planOf(install);
  const kinds = Object.keys(QUOTAS.free) as QuotaKind[];
  const used = await Promise.all(kinds.map((k) => kv.get<number>(`q:${install}:${monthKey()}:${k}`)));
  return {
    plan,
    month: monthKey(),
    quotas: Object.fromEntries(kinds.map((k, i) => [k, { used: used[i] ?? 0, limit: QUOTAS[plan][k] }])),
  };
}

/** Consumes one unit; throws 402 when the month's quota is spent. */
export async function consume(install: string, kind: QuotaKind) {
  const plan = await planOf(install);
  const n = await kv.incr(`q:${install}:${monthKey()}:${kind}`, TTL);
  if (n > QUOTAS[plan][kind]) throw new HttpError(402, 'quota_exceeded', `${kind} kotası doldu`);
  return { plan, used: n, limit: QUOTAS[plan][kind] };
}
