import { z } from 'zod';

import { handle, HttpError, installId, json, rateLimit, readJson } from '@/lib/http';
import { kv } from '@/lib/redis';

const REPORT_TTL = 90 * 24 * 60 * 60;

const input = z.object({
  /** Where the AI output was shown: ask, weekly, buy, insight… */
  source: z.string().max(40),
  /** The flagged AI text, sent only because the user chose to report it. */
  text: z.string().max(2000),
  reason: z.enum(['wrong', 'offensive', 'other']).default('other'),
});

/**
 * POST /api/ai/report — in-app flagging of AI output (Google Play AI-generated content policy, docs/03 GR-09).
 * The report is kept 90 days for review; it carries no install id.
 */
export const POST = handle(async (req: Request) => {
  await rateLimit(`ai-report:${installId(req)!}`, 5, 30);
  const p = input.safeParse(await readJson(req, 4_000));
  if (!p.success) throw new HttpError(400, 'bad_input');
  const at = new Date().toISOString();
  await kv.set(`ai-report:${at}:${crypto.randomUUID()}`, { ...p.data, at }, REPORT_TTL);
  console.log(JSON.stringify({ evt: 'ai_report', source: p.data.source, reason: p.data.reason, at }));
  return json({ ok: true });
});
