import { kv } from '@/lib/redis';
import { crypto, fxRates, metals } from './sources';

export type PriceEntry = { minor: number; source: string };
export type PriceTable = { asOf: string; prices: Record<string, PriceEntry>; errors: string[] };

const KEY = 'prices:latest';
const toMinor = (try_: number) => Math.round(try_ * 100);

/**
 * Fetches every source; a failing source keeps its previous values so one outage never blanks the table.
 * TEFAS funds and BIST stocks have no approved free source yet — manual price in the app (docs/06 §4).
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

  const jobs: [string, () => Promise<Record<string, number>>][] = [['crypto', crypto]];
  if (usdTry) jobs.push(['metals', () => metals(usdTry!)]);
  else errors.push('metals: no USD/TRY');

  await Promise.all(
    jobs.map(async ([name, fn]) => {
      try {
        for (const [k, v] of Object.entries(await fn())) prices[k] = { minor: toMinor(v), source: name === 'crypto' ? 'CoinGecko' : 'gold-api' };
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
