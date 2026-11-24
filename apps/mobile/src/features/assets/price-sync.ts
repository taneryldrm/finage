import { and, desc, eq, isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { assets, prices } from '@/db/schema';
import { api } from '@/lib/api';

/**
 * Pulls prices from the server (apps/web /api/prices: TCMB FX, gold, CoinGecko crypto, TEFAS funds, BIST via Yahoo)
 * into the local `prices` table. Only asset codes leave the phone, never quantities (docs/06 §4). Codes the server
 * can't price (custom / other assets) keep their manual or last-trade price.
 */
type PriceTable = { asOf: string; now?: string; prices: Record<string, { minor: number; source: string }> };

let lastRun = 0;
const MIN_INTERVAL_MS = 15 * 60 * 1000;
const PRICED = /^(USD|EUR|GBP|CHF|XAU_|XAG_|CG:|TEFAS:|BIST:)/;

export async function syncPrices(d: DB, opts: { codes?: string[]; force?: boolean } = {}) {
  if (!opts.force && !opts.codes && Date.now() - lastRun < MIN_INTERVAL_MS) return 0;
  const held = opts.codes ?? (await d.select({ code: assets.code }).from(assets).where(isNull(assets.deletedAt))).map((a) => a.code);
  const codes = [...new Set(held)].filter((c) => PRICED.test(c)).slice(0, 100);
  if (!codes.length) return 0;
  let table: PriceTable;
  try {
    table = await api<PriceTable>(`/prices?codes=${encodeURIComponent(codes.join(','))}`, undefined, { timeoutMs: 20_000 });
  } catch {
    return 0; // offline: keep cached prices
  }
  if (!opts.codes) lastRun = Date.now();
  // BIST quotes move between table refreshes, so rows are stamped with the server's clock; an unchanged price only moves its timestamp.
  const asOf = table.now ?? table.asOf;
  let written = 0;
  for (const [code, p] of Object.entries(table.prices)) {
    const [latest] = await d.select().from(prices).where(eq(prices.code, code)).orderBy(desc(prices.asOf)).limit(1);
    if (latest && latest.asOf >= asOf) continue;
    if (latest && latest.priceMinor === p.minor) {
      // Same price: just move its timestamp, so "Son güncelleme" shows the check happened without adding a chart point.
      await d.update(prices).set({ asOf, source: p.source }).where(and(eq(prices.code, code), eq(prices.asOf, latest.asOf)));
      continue;
    }
    await d.insert(prices).values({ code, priceMinor: p.minor, asOf, source: p.source });
    written++;
  }
  return written;
}

/** Every TEFAS fund (code + title) for the fund search; fetched once per app session. */
export type FundInfo = { code: string; name: string; kind: 'YAT' | 'EMK' | 'BYF' };
let fundsCache: Promise<FundInfo[]> | null = null;
export function fetchFunds() {
  fundsCache ??= api<{ funds: FundInfo[] }>('/prices/funds', undefined, { timeoutMs: 30_000 })
    .then((r) => r.funds)
    .catch(() => {
      fundsCache = null; // retry next time
      return [];
    });
  return fundsCache;
}
