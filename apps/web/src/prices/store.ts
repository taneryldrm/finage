import { kv } from '@/lib/redis';
import { bistQuote, crypto, fxRates, metals, tefas, type FundInfo } from './sources';

export type PriceEntry = { minor: number; source: string };
export type PriceTable = { asOf: string; prices: Record<string, PriceEntry>; errors: string[] };

const KEY = 'prices:latest';
const FUNDS_KEY = 'prices:funds';
const LOCK_KEY = 'prices:refreshing';
/** Older than this, a request refreshes the table (live sources: gold, crypto; TCMB and TEFAS change daily). */
export const STALE_MS = 30 * 60 * 1000;
const BIST_TTL_S = 15 * 60;
// The app stores prices in kuruş. Funds priced under 0,05 ₺ are dropped in tefas() (rounding would distort them).
const toMinor = (try_: number) => Math.max(1, Math.round(try_ * 100));

/**
 * Fetches every source; a failing source keeps its previous values so one outage never blanks the table.
 * BIST stocks are not in the table: they are fetched per requested code (see pricesFor).
 */
export async function refreshPrices(): Promise<PriceTable> {
  const prev = (await kv.get<PriceTable>(KEY))?.prices ?? {};
  const prices: Record<string, PriceEntry> = { ...prev };
  const errors: string[] = [];

  let usdTry: number | undefined;
  try {
    const fx = await fxRates();
    usdTry = fx.rates.USD;
    for (const [k, v] of Object.entries(fx.rates)) prices[k] = { minor: toMinor(v), source: fx.source };
  } catch (e) {
    errors.push(`fx: ${(e as Error).message}`);
    usdTry = prev.USD ? prev.USD.minor / 100 : undefined;
  }

  const jobs: [string, string, () => Promise<Record<string, number>>][] = [
    ['crypto', 'CoinGecko', crypto],
    [
      'tefas',
      'TEFAS',
      async () => {
        const t = await tefas();
        await kv.set(FUNDS_KEY, t.funds);
        return t.prices;
      },
    ],
  ];
  if (usdTry) jobs.push(['metals', 'gold-api', () => metals(usdTry!)]);
  else errors.push('metals: no USD/TRY');

  await Promise.all(
    jobs.map(async ([name, source, fn]) => {
      try {
        for (const [k, v] of Object.entries(await fn())) prices[k] = { minor: toMinor(v), source };
      } catch (e) {
        errors.push(`${name}: ${(e as Error).message}`);
      }
    }),
  );

  const table: PriceTable = { asOf: new Date().toISOString(), prices, errors };
  await kv.set(KEY, table);
  return table;
}

export async function latestPrices(): Promise<PriceTable | null> {
  return kv.get<PriceTable>(KEY);
}

/** The table, refreshed first when it is older than STALE_MS (one refresher at a time; others get the cached table). */
export async function freshPrices(): Promise<PriceTable> {
  const table = await latestPrices();
  if (table && Date.now() - new Date(table.asOf).getTime() < STALE_MS) return table;
  if (table && (await kv.incr(LOCK_KEY, 60)) > 1) return table;
  try {
    return await refreshPrices();
  } finally {
    await kv.del(LOCK_KEY);
  }
}

/** BIST closing / delayed prices for the requested tickers, cached 15 min per ticker. Unknown tickers are skipped. */
export async function bistPrices(tickers: string[]): Promise<Record<string, PriceEntry>> {
  const out: Record<string, PriceEntry> = {};
  await Promise.all(
    tickers.slice(0, 50).map(async (t) => {
      const key = `prices:bist:${t}`;
      const cached = await kv.get<PriceEntry>(key);
      if (cached) return void (out[`BIST:${t}`] = cached);
      try {
        const e = { minor: toMinor(await bistQuote(t)), source: 'Yahoo' };
        await kv.set(key, e, BIST_TTL_S);
        out[`BIST:${t}`] = e;
      } catch {
        // unknown ticker or source down: the app keeps its last / manual price
      }
    }),
  );
  return out;
}

export async function fundList(): Promise<FundInfo[]> {
  return (await kv.get<FundInfo[]>(FUNDS_KEY)) ?? (await refreshPrices(), (await kv.get<FundInfo[]>(FUNDS_KEY)) ?? []);
}
