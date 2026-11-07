import { handle, HttpError, json } from '@/lib/http';
import { latestPrices, refreshPrices } from '@/prices/store';

/**
 * GET /api/prices?codes=USD,XAU_GRAM,CG:bitcoin — only asset codes are sent, never quantities (docs/06 §4).
 * Response is CDN-cached; the table changes once a day.
 */
export const GET = handle(async (req: Request) => {
  const codes = new URL(req.url).searchParams.get('codes')?.split(',').filter(Boolean) ?? [];
  if (codes.length > 100 || codes.some((c) => c.length > 40)) throw new HttpError(400, 'bad_codes');
  const table = (await latestPrices()) ?? (await refreshPrices());
  const prices = codes.length ? Object.fromEntries(codes.filter((c) => table.prices[c]).map((c) => [c, table.prices[c]])) : table.prices;
  return json(
    { asOf: table.asOf, prices },
    200,
    { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  );
});
