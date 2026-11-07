import { google } from '@ai-sdk/google';

/**
 * Task → model routing (docs/05 §2.2). Demo stage: Gemini free tier, test data only.
 * ⛔ Before real user data (phase 6) switch to a paid tier that does not train on data (docs/05 §2.1).
 */
export const DEFAULT_MODEL = process.env.AI_MODEL || 'gemini-3.5-flash';

export const PROMPT_VERSION = 'v1';

export function modelFor(_task: string) {
  return { provider: 'gemini' as const, id: DEFAULT_MODEL, model: google(DEFAULT_MODEL) };
}

export const aiConfigured = () => Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);

export const disabledTasks = () =>
  new Set((process.env.AI_DISABLED_TASKS ?? '').split(',').map((s) => s.trim()).filter(Boolean));
