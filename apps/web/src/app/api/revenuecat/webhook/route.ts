import { handle, HttpError, json, readJson } from '@/lib/http';
import { ENTITLEMENT, isInstallId, revenueCatConfigured, syncFromRevenueCat, webhookAuthorized, writePlan } from '@/lib/premium';

type RcEvent = {
  type?: string;
  app_user_id?: string;
  original_app_user_id?: string;
  aliases?: string[];
  transferred_from?: string[];
  transferred_to?: string[];
  entitlement_ids?: string[] | null;
  expiration_at_ms?: number | null;
};

/**
 * POST /api/revenuecat/webhook — RevenueCat lifecycle events (purchase, renewal, cancellation, expiration, transfer).
 * Every install id named in the event is re-read from the REST API, so event order and retries never matter.
 */
export const POST = handle(async (req: Request) => {
  if (!webhookAuthorized(req)) throw new HttpError(401, 'unauthorized');
  const body = (await readJson(req, 64_000)) as { event?: RcEvent };
  const e = body.event;
  if (!e?.type) throw new HttpError(400, 'bad_event');
  if (e.type === 'TEST') return json({ ok: true });

  const ids = new Set([e.app_user_id, e.original_app_user_id, ...(e.aliases ?? []), ...(e.transferred_from ?? []), ...(e.transferred_to ?? [])].filter(isInstallId).map((x) => x.toLowerCase()));

  for (const id of ids) {
    if (revenueCatConfigured()) {
      await syncFromRevenueCat(id);
    } else {
      // No REST key: fall back to the event itself.
      const grants = (e.entitlement_ids ?? []).includes(ENTITLEMENT);
      await writePlan(id, e.type !== 'EXPIRATION' && grants, e.expiration_at_ms ?? null);
    }
  }
  return json({ ok: true, updated: ids.size });
});
