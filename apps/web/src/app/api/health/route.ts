import { aiConfigured, DEFAULT_MODEL } from '@/ai/config';
import { json } from '@/lib/http';
import { hasRedis } from '@/lib/redis';
import { latestPrices } from '@/prices/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const prices = await latestPrices().catch(() => null);
  return json({ ok: true, ai: aiConfigured() ? DEFAULT_MODEL : 'off', redis: hasRedis, pricesAsOf: prices?.asOf ?? null });
}
