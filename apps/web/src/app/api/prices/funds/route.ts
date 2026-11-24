import { handle, json } from '@/lib/http';
import { fundList } from '@/prices/store';

export const maxDuration = 60;

/** GET /api/prices/funds — every TEFAS fund (code, title, kind) for the in-app fund search. Changes daily. */
export const GET = handle(async () => {
  const funds = await fundList();
  return json({ funds }, 200, { 'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=86400' });
});
