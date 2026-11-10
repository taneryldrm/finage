import { eq, isNull } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { categories, profile } from '@/db/schema';
import { toLocalDate } from '@/domain/period';
import { aiCall, refreshAiQuota, type AiFailure } from '@/lib/ai';
import type { ChatAction } from './actions';
import { monthSnapshot, runAskTool, walletBalances } from './tools';

type ToolCall = { toolCallId: string; toolName: string; input: Record<string, unknown> };
type AskResponse = { type: 'tool_calls'; calls: ToolCall[]; state: unknown[] } | { type: 'answer'; text: string | null; fallback: boolean };

export type AskResult = { ok: true; text: string; actions: ChatAction[] } | { ok: false; reason: AiFailure; actions: ChatAction[] };

const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const HIDDEN_KEYS = ['adjustment', 'transfer', 'goal_contribution'];

/** Snapshot sent with every question: categories (with kind), wallet balances and this period's totals. */
async function buildContext(d: DB, msd: number) {
  const cats = await d.select({ id: categories.id, key: categories.systemKey, name: categories.name, kind: categories.kind, hidden: categories.isHidden }).from(categories).where(isNull(categories.deletedAt));
  const now = new Date();
  return {
    today: toLocalDate(now),
    weekday: WEEKDAYS[now.getDay()],
    monthStartDay: msd,
    categories: cats
      .filter((c) => !c.hidden && (c.kind === 'expense' || c.kind === 'income') && !HIDDEN_KEYS.includes(c.key ?? ''))
      .slice(0, 80)
      .map((c) => ({ key: c.key ?? c.id, name: c.name.slice(0, 40), kind: c.kind })),
    wallets: walletBalances()
      .slice(0, 30)
      .map((w) => ({ name: w.name.slice(0, 40), type: w.type, balance_tl: w.balance_tl })),
    month: monthSnapshot(msd),
  };
}

/**
 * T7 — runs the stateless tool loop: the server asks for data or a change, the phone answers with local
 * aggregates or performs the change (docs/05 §5). Actions taken are returned even when the final text fails.
 */
export async function askAi(d: DB, question: string, history: { role: 'user' | 'assistant'; text: string }[]): Promise<AskResult> {
  const [me] = await d.select({ msd: profile.monthStartDay }).from(profile).where(eq(profile.id, 'me'));
  const msd = me?.msd ?? 1;
  const context = await buildContext(d, msd);
  const actions: ChatAction[] = [];
  let state: unknown[] = [];
  let toolResults: { toolCallId: string; toolName: string; result: unknown }[] = [];
  for (let round = 0; round < 8; round++) {
    const r = await aiCall<AskResponse>('ask', { question: question.slice(0, 1000), context, history: history.slice(-12), state, toolResults }, 45_000);
    if (!r.ok) return { ...r, actions };
    if (r.data.type === 'answer') {
      refreshAiQuota();
      return r.data.text ? { ok: true, text: r.data.text, actions } : { ok: false, reason: 'fallback', actions };
    }
    state = r.data.state;
    toolResults = [];
    for (const c of r.data.calls.slice(0, 10)) {
      const out = await runAskTool(d, c.toolName, c.input ?? {}, msd);
      actions.push(...out.actions);
      toolResults.push({ toolCallId: c.toolCallId, toolName: c.toolName, result: out.result });
    }
  }
  return { ok: false, reason: 'fallback', actions };
}
