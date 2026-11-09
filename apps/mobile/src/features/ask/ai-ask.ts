import { eq } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { profile } from '@/db/schema';
import { toLocalDate } from '@/domain/period';
import { aiCall, aiCategories, refreshAiQuota, type AiFailure } from '@/lib/ai';
import { runAskTool } from './tools';

type ToolCall = { toolCallId: string; toolName: string; input: Record<string, unknown> };
type AskResponse = { type: 'tool_calls'; calls: ToolCall[]; state: unknown[] } | { type: 'answer'; text: string | null; fallback: boolean };

/** T7 — runs the stateless tool loop: the server asks for data, the phone answers with local aggregates (docs/05 §5). */
export async function askAi(d: DB, question: string, history: { role: 'user' | 'assistant'; text: string }[]): Promise<{ ok: true; text: string } | { ok: false; reason: AiFailure }> {
  const [me] = await d.select({ msd: profile.monthStartDay }).from(profile).where(eq(profile.id, 'me'));
  const msd = me?.msd ?? 1;
  const cats = (await aiCategories(d)).map((c) => c.name);
  const context = { today: toLocalDate(new Date()), monthStartDay: msd, categories: cats };
  let state: unknown[] = [];
  let toolResults: { toolCallId: string; toolName: string; result: unknown }[] = [];
  for (let round = 0; round < 5; round++) {
    const r = await aiCall<AskResponse>('ask', { question: question.slice(0, 500), context, history: history.slice(-10), state, toolResults });
    if (!r.ok) return r;
    if (r.data.type === 'answer') {
      refreshAiQuota();
      return r.data.text ? { ok: true, text: r.data.text } : { ok: false, reason: 'fallback' };
    }
    state = r.data.state;
    toolResults = r.data.calls.slice(0, 8).map((c) => ({ toolCallId: c.toolCallId, toolName: c.toolName, result: runAskTool(c.toolName, c.input ?? {}, msd) }));
  }
  return { ok: false, reason: 'fallback' };
}
