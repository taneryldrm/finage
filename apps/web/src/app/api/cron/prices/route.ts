import { handle, HttpError, json } from '@/lib/http';
import { refreshPrices } from '@/prices/store';

export const maxDuration = 60;

/** Vercel Cron, daily 18:30 TR (vercel.json). */
export const GET = handle(async (req: Request) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) throw new HttpError(401, 'unauthorized');
  const t = await refreshPrices();
  return json({ asOf: t.asOf, count: Object.keys(t.prices).length, errors: t.errors });
});
