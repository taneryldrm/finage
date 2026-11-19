import { gateway } from 'ai';

/**
 * Task → model routing (docs/05 §2.2) through Vercel AI Gateway (D-75).
 * Auth: OIDC on Vercel deployments (no key); locally `vercel env pull` or AI_GATEWAY_API_KEY.
 * Demo stage: Gemini 2.5 Flash (the only Gemini on free AI Gateway credits). Production plan: 'anthropic/claude-haiku-5.5' — one env change (AI_MODEL).
 */
export const DEFAULT_MODEL = process.env.AI_MODEL || 'google/gemini-2.5-flash';

export const PROMPT_VERSION = 'v1';

export function modelFor(_task: string) {
  const id = DEFAULT_MODEL;
  return { provider: id.split('/')[0], id, model: gateway(id) };
}

export const aiConfigured = () => Boolean(process.env.VERCEL || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY);

export const disabledTasks = () =>
  new Set((process.env.AI_DISABLED_TASKS ?? '').split(',').map((s) => s.trim()).filter(Boolean));

/**
 * Sent with every AI call: providers must not retain or train on Finage requests (docs/10, privacy policy, Apple 5.1.2(i)).
 * The Gateway only routes to providers that honour both; verified with google/gemini-2.5-flash (Vertex).
 */
export const PROVIDER_OPTIONS = {
  gateway: { zeroDataRetention: true, disallowPromptTraining: true },
} as const;
