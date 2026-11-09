import { desc, eq, isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { assets, prices } from '@/db/schema';
import { api } from '@/lib/api';

/**
 * Pulls the server price cache (apps/web /api/prices: TCMB FX, gold, CoinGecko) into the local `prices` table.
 * Only asset codes leave the phone, never quantities (docs/06 §4). TEFAS/BIST codes are not served yet; those keep
 * their manual / last-trade price.
 */
type PriceTable = { asOf: string; prices: Record<string, { minor: number; source: string }> };

let lastRun = 0;
const MIN_INTERVAL_MS = 60 * 60 * 1000;

export async function syncPrices(d: DB, opts: { codes?: string[]; force?: boolean } = {}) {
  if (!opts.force && !opts.codes && Date.now() - lastRun < MIN_INTERVAL_MS) return 0;
  const held = opts.codes ?? (await d.select({ code: assets.code }).from(assets).where(isNull(assets.deletedAt))).map((a) => a.code);
  const codes = [...new Set(held)].filter((c) => !c.startsWith('TEFAS:') && !c.startsWith('BIST:')).slice(0, 100);
  if (!codes.length) return 0;
  let table: PriceTable;
  try {
    table = await api<PriceTable>(`/prices?codes=${encodeURIComponent(codes.join(','))}`, undefined, { timeoutMs: 10_000 });
  } catch {
    return 0; // offline: keep cached prices
  }
  if (!opts.codes) lastRun = Date.now();
  let written = 0;
  for (const [code, p] of Object.entries(table.prices)) {
    const [latest] = await d.select({ asOf: prices.asOf }).from(prices).where(eq(prices.code, code)).orderBy(desc(prices.asOf)).limit(1);
    if (latest && latest.asOf >= table.asOf) continue;
    await d.insert(prices).values({ code, priceMinor: p.minor, asOf: table.asOf, source: p.source });
    written++;
  }
  return written;
}
