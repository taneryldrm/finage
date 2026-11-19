import { generateText, Output } from 'ai';

import { HttpError } from '@/lib/http';
import { modelFor, PROMPT_VERSION, PROVIDER_OPTIONS } from './config';
import { hasAdvice, unknownNumbers } from './guard';
import { SYSTEM_RULES, wrapInput } from './rules';
import { TASKS, type TaskName } from './tasks';

type Status = 'ok' | 'retry' | 'fallback' | 'error';

/** Metrics only — never request or response content (docs/05 §9). */
export function logMetric(m: Record<string, string | number | undefined>) {
  console.log(JSON.stringify({ evt: 'ai', prompt_version: PROMPT_VERSION, ...m }));
}

/**
 * Runs a structured task: schema validation → number check → advice filter.
 * One retry on any failure, then `fallback` so the app uses its template / manual path (docs/05 §10).
 */
export async function runTask(task: TaskName, input: unknown, plan: string) {
  const def = TASKS[task];
  const { id, provider, model } = modelFor(task);
  const started = Date.now();
  let status: Status = 'ok';
  let usage = { in: 0, out: 0, cached: 0 };

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await generateText({
        model,
        providerOptions: PROVIDER_OPTIONS,
        instructions: `${SYSTEM_RULES}\n\n${def.prompt}`,
        prompt: wrapInput(input),
        output: Output.object({ schema: def.output }),
        abortSignal: AbortSignal.timeout(def.timeoutMs * 2),
        maxRetries: 0,
      });
      usage = {
        in: usage.in + (res.usage.inputTokens ?? 0),
        out: usage.out + (res.usage.outputTokens ?? 0),
        cached: usage.cached + (res.usage.inputTokenDetails?.cacheReadTokens ?? 0),
      };
      const out = res.output;
      if ('numberCheck' in def && def.numberCheck && unknownNumbers(out, input).length) throw new Error('number_check');
      if (hasAdvice(out)) throw new Error('advice_filter');
      logMetric({ task, provider, model: id, plan, status, latency_ms: Date.now() - started, input_tokens: usage.in, output_tokens: usage.out, cached_tokens: usage.cached });
      return { fallback: false as const, data: out };
    } catch (e) {
      if (e instanceof HttpError) throw e;
      status = attempt === 0 ? 'retry' : 'fallback';
      if (attempt === 1) {
        logMetric({ task, provider, model: id, plan, status, error: e instanceof Error ? e.message.slice(0, 60) : 'unknown', latency_ms: Date.now() - started });
      }
    }
  }
  return { fallback: true as const, data: null };
}
