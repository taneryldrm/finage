import { handle, HttpError, json } from '@/lib/http';
import { BIST_RE } from '@/prices/sources';
import { bistPrices, freshPrices } from '@/prices/store';

export const maxDuration = 60;

/**
 * GET /api/prices?codes=USD,XAU_GRAM,CG:bitcoin,TEFAS:AFT,BIST:THYAO — only asset codes are sent, never quantities
 * (docs/06 §4). The table refreshes itself when older than 30 min; BIST quotes are fetched per code (15 min cache).
 */
export const GET = handle(async (req: Request) => {
  const codes = new URL(req.url).searchParams.get('codes')?.split(',').filter(Boolean) ?? [];
  if (codes.length > 100 || codes.some((c) => c.length > 40)) throw new HttpError(400, 'bad_codes');
  const table = await freshPrices();
  const tickers = [...new Set(codes.filter((c) => c.startsWith('BIST:')).map((c) => c.slice(5).toUpperCase()).filter((t) => BIST_RE.test(t)))];
  const all = { ...table.prices, ...(tickers.length ? await bistPrices(tickers) : {}) };
  const prices = codes.length ? Object.fromEntries(codes.filter((c) => all[c]).map((c) => [c, all[c]])) : table.prices;
  return json({ asOf: table.asOf, now: new Date().toISOString(), prices }, 200, { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800' });
});
