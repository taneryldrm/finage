import { generateText, modelMessageSchema, tool, type ModelMessage } from 'ai';
import { z } from 'zod';

import { HttpError } from '@/lib/http';
import { modelFor } from './config';
import { hasAdvice, unknownNumbers } from './guard';
import { SYSTEM_RULES } from './rules';
import { logMetric } from './run';

/**
 * T7 — Finage'a Sor (docs/05 §5). The AI never sees the database: it asks for data with tool calls,
 * the phone runs the tool locally and sends back only the (aggregated, row-limited) result.
 * Stateless: the conversation state for the current question travels with the client as an opaque array.
 */

const period = z.enum(['this_week', 'last_week', 'this_month', 'last_month', 'last_3_months', 'this_year', 'custom']);
const filters = z
  .object({
    category: z.string().max(40).optional(),
    wallet: z.string().max(40).optional(),
    merchant: z.string().max(60).optional(),
    type: z.enum(['expense', 'income']).optional(),
    from: z.string().optional(),
    to: z.string().optional(),
  })
  .optional();

// No `execute`: generateText stops and returns the calls for the phone to run.
export const ASK_TOOLS = {
  get_spending_summary: tool({
    description: 'Dönem bazlı toplamlar, adet ve ortalama. Kategori/cüzdan/mağazaya göre gruplanabilir.',
    inputSchema: z.object({ period, group_by: z.enum(['category', 'wallet', 'merchant', 'day', 'week', 'month', 'none']), filters }),
  }),
  get_transactions: tool({
    description: 'İşlem listesi (tarih, tutar, kategori, mağaza). En fazla 20 satır.',
    inputSchema: z.object({ period, filters, limit: z.number().int().min(1).max(20) }),
  }),
  compare_periods: tool({
    description: 'İki dönemi karşılaştırır; fark ve enflasyon lensi payları.',
    inputSchema: z.object({ a: period, b: period, group_by: z.enum(['category', 'none']) }),
  }),
  get_limit_status: tool({ description: 'Limitler: limit, harcanan, hız.', inputSchema: z.object({ month: z.string().optional() }) }),
  get_goal_progress: tool({ description: 'Hedef ilerlemesi ve tahmini tarih.', inputSchema: z.object({ goal: z.string().max(40).optional() }) }),
  get_net_worth: tool({ description: 'Varlık türü toplamları ve değişim.', inputSchema: z.object({ breakdown: z.boolean() }) }),
  get_subscriptions: tool({ description: 'Abonelikler: servis, tutar, döngü, zam geçmişi.', inputSchema: z.object({}) }),
  get_upcoming: tool({ description: 'Yaklaşan ödemeler.', inputSchema: z.object({ days: z.number().int().min(1).max(90) }) }),
};

export const askInput = z.object({
  question: z.string().min(1).max(500),
  context: z.object({
    today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    monthStartDay: z.number().int().min(1).max(31),
    categories: z.array(z.string().max(40)).max(80),
  }),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(1500) })).max(10).default([]),
  state: z.array(modelMessageSchema).max(20).default([]),
  toolResults: z
    .array(z.object({ toolCallId: z.string().max(100), toolName: z.string().max(40), result: z.unknown() }))
    .max(8)
    .default([]),
});

const MAX_ROUNDS = 4;

const ASK_PROMPT = `Görev: Kullanıcının kendi finansal verisiyle ilgili sorusunu yanıtla.
- Veriye ihtiyacın varsa araçları kullan; araç sonucunda olmayan bir sayıyı asla yazma.
- Cevap en fazla 4 kısa cümle. Gerekirse tek bir somut öneriyle bitir.
- Veri yoksa bunu dürüstçe söyle.`;

export async function runAsk(raw: z.infer<typeof askInput>, plan: string) {
  const { id, provider, model } = modelFor('ask');
  const started = Date.now();

  const state: ModelMessage[] = [...raw.state];
  if (raw.toolResults.length) {
    state.push({
      role: 'tool',
      content: raw.toolResults.map((r) => ({
        type: 'tool-result' as const,
        toolCallId: r.toolCallId,
        toolName: r.toolName,
        output: { type: 'json' as const, value: JSON.parse(JSON.stringify(r.result ?? null)) },
      })),
    });
  }
  const rounds = state.filter((m) => m.role === 'assistant').length;
  if (rounds > MAX_ROUNDS) throw new HttpError(400, 'too_many_rounds');

  const messages: ModelMessage[] = [
    ...raw.history.map((h) => ({ role: h.role, content: h.text }) as ModelMessage),
    { role: 'user', content: `<user_input>${raw.question}</user_input>` },
    ...state,
  ];

  const res = await generateText({
    model,
    instructions: `${SYSTEM_RULES}\n\n${ASK_PROMPT}\n\nBağlam: bugün ${raw.context.today}, ay başlangıç günü ${raw.context.monthStartDay}. Kategoriler: ${raw.context.categories.join(', ')}.`,
    messages,
    tools: ASK_TOOLS,
    toolChoice: rounds >= MAX_ROUNDS ? 'none' : 'auto',
    abortSignal: AbortSignal.timeout(12_000),
    maxRetries: 0,
  });
  const nextState = [...state, ...res.responseMessages];

  logMetric({ task: 'ask', provider, model: id, plan, status: 'ok', round: rounds, latency_ms: Date.now() - started, input_tokens: res.usage.inputTokens, output_tokens: res.usage.outputTokens });

  if (res.toolCalls.length) {
    return {
      type: 'tool_calls' as const,
      calls: res.toolCalls.map((c) => ({ toolCallId: c.toolCallId, toolName: c.toolName, input: c.input })),
      state: nextState,
    };
  }

  const evidence = { question: raw.question, results: state.filter((m) => m.role === 'tool') };
  const safe = !hasAdvice(res.text) && unknownNumbers(res.text, evidence).length === 0;
  return {
    type: 'answer' as const,
    text: safe ? res.text : null, // null → the app shows its local answer / "yanıt veremiyorum" state
    fallback: !safe,
  };
}
