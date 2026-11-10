import { askInput, runAsk } from '@/ai/ask';
import { aiConfigured, disabledTasks } from '@/ai/config';
import { runTask } from '@/ai/run';
import { isTask, TASKS } from '@/ai/tasks';
import { handle, HttpError, installId, json, rateLimit, readJson } from '@/lib/http';
import { consume, planOf } from '@/lib/quota';
import { kv } from '@/lib/redis';

export const maxDuration = 60;

const DAILY_GLOBAL_CAP = Number(process.env.AI_DAILY_CAP ?? 5000);

/** POST /api/ai/:task — AI middleware (docs/05 §3). Stores no content. */
/** AI Gateway / provider rate limits are a temporary "busy", not a server error. */
const isRateLimit = (e: unknown) => e instanceof Error && /RateLimit|rate limit|429/i.test(`${e.name} ${e.message}`);

export const POST = handle(async (req: Request, ctx: { params: Promise<{ task: string }> }) => {
  try {
    return await run(req, ctx);
  } catch (e) {
    if (isRateLimit(e)) throw new HttpError(503, 'ai_busy', 'AI şu an yoğun');
    throw e;
  }
});

async function run(req: Request, ctx: { params: Promise<{ task: string }> }) {
  const { task } = await ctx.params;
  if (task !== 'ask' && !isTask(task)) throw new HttpError(404, 'unknown_task');
  if (!aiConfigured() || disabledTasks().has(task)) throw new HttpError(503, 'ai_off', 'AI şu an kapalı');

  const install = installId(req)!;
  await rateLimit(`ai:${install}`);
  const plan = await planOf(install);

  // Global daily ceiling: past it, only Premium requests run (docs/05 §8).
  const day = new Date().toISOString().slice(0, 10);
  const total = await kv.incr(`ai:global:${day}`, 90_000);
  if (total > DAILY_GLOBAL_CAP && plan !== 'premium') throw new HttpError(503, 'ai_busy', 'AI şu an yoğun');

  const body = await readJson(req, task === 'ask' ? 64_000 : 24_000);

  if (task === 'ask') {
    const input = askInput.safeParse(body);
    if (!input.success) throw new HttpError(400, 'bad_input');
    // One question = one quota unit, counted on the first round only.
    const quota = input.data.state.length === 0 ? await consume(install, 'ask') : null;
    return json({ ...(await runAsk(input.data, plan)), quota });
  }

  const def = TASKS[task];
  if ('premiumOnly' in def && def.premiumOnly && plan !== 'premium') throw new HttpError(402, 'premium_required');
  const input = def.input.safeParse(body);
  if (!input.success) throw new HttpError(400, 'bad_input');
  const quota = 'quota' in def && def.quota ? await consume(install, def.quota) : null;

  const res = await runTask(task, input.data, plan);
  // Free plan: weekly digest shows only the first card (docs/11 §3).
  if (task === 'weekly_digest' && !res.fallback && plan === 'free') {
    const data = res.data as { cards: unknown[] };
    return json({ ...res, data: { cards: data.cards.slice(0, 1), locked: data.cards.length - 1 }, quota });
  }
  return json({ ...res, quota });
}
