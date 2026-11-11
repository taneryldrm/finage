import { handle, installId, json, rateLimit } from '@/lib/http';
import { revenueCatConfigured, syncFromRevenueCat } from '@/lib/premium';
import { planOf } from '@/lib/quota';

/**
 * POST /api/premium/sync — the app calls this right after a purchase, restore or entitlement change so AI quotas
 * lift immediately instead of waiting for the webhook. The plan is always read from RevenueCat, never from the client.
 */
export const POST = handle(async (req: Request) => {
  const install = installId(req)!;
  await rateLimit(`premium-sync:${install}`, 6, 60);
  if (!revenueCatConfigured()) return json({ plan: await planOf(install) });
  return json({ plan: await syncFromRevenueCat(install) });
});
