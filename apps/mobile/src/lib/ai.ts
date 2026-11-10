import { eq, isNull } from 'drizzle-orm';
import { create } from 'zustand';

import type { DB } from '@/db/client';
import { categories, profile } from '@/db/schema';
import { api, ApiError } from './api';

/**
 * Client for the Finage AI middleware (apps/web /api/ai/*, docs/05). Every call is opt-in (profile.aiConsent),
 * sends only the minimal anonymous payload the task schema allows, and degrades to the local path on any failure.
 */

export type QuotaKind = 'nl' | 'receipt' | 'ask' | 'buy';
export type Quota = { used: number; limit: number };
export type AiFailure = 'off' | 'busy' | 'quota' | 'premium' | 'offline' | 'fallback' | 'error';
export type AiResult<T> = { ok: true; data: T } | { ok: false; reason: AiFailure };

type QuotaState = { quotas: Partial<Record<QuotaKind, Quota>>; set: (q: Partial<Record<QuotaKind, Quota>>) => void };
export const useAiQuota = create<QuotaState>((set) => ({ quotas: {}, set: (q) => set((s) => ({ quotas: { ...s.quotas, ...q } })) }));

export async function aiConsent(d: DB) {
  const [me] = await d.select({ ai: profile.aiConsent }).from(profile).where(eq(profile.id, 'me'));
  return !!me?.ai;
}

/** Refreshes the cached monthly quota (shown as "Bu ay 3/15 AI kaydı"). */
export async function refreshAiQuota() {
  try {
    const r = await api<{ quotas: Record<QuotaKind, Quota> }>('/ai/quota', undefined, { timeoutMs: 8000 });
    useAiQuota.getState().set(r.quotas);
  } catch {
    // Offline or server down: keep the last known numbers.
  }
}

const failure = (e: unknown): AiFailure => {
  if (e instanceof ApiError) {
    if (e.code === 'quota_exceeded') return 'quota';
    if (e.code === 'premium_required') return 'premium';
    if (e.code === 'ai_busy') return 'busy';
    if (e.code === 'ai_off') return 'off';
    return 'error';
  }
  return 'offline';
};

/** Runs one AI task. `kind` updates the cached quota from the server's answer. */
export async function aiTask<T>(task: string, input: unknown, kind?: QuotaKind, timeoutMs = 15_000): Promise<AiResult<T>> {
  try {
    const r = await api<{ fallback: boolean; data: T | null; quota: { used: number; limit: number } | null }>(`/ai/${task}`, input, { timeoutMs });
    if (kind && r.quota) useAiQuota.getState().set({ [kind]: { used: r.quota.used, limit: r.quota.limit } });
    if (r.fallback || r.data === null) return { ok: false, reason: 'fallback' };
    return { ok: true, data: r.data };
  } catch (e) {
    return { ok: false, reason: failure(e) };
  }
}

/** Raw call for multi-round tasks (Finage'a Sor tool loop). */
export async function aiCall<T>(task: string, input: unknown, timeoutMs = 20_000): Promise<AiResult<T>> {
  try {
    return { ok: true, data: await api<T>(`/ai/${task}`, input, { timeoutMs }) };
  } catch (e) {
    return { ok: false, reason: failure(e) };
  }
}

/** Category list the server may choose from: system key when present, otherwise the row id. */
export async function aiCategories(d: DB, kind?: 'expense' | 'income') {
  const rows = await d.select({ id: categories.id, key: categories.systemKey, name: categories.name, kind: categories.kind, hidden: categories.isHidden }).from(categories).where(isNull(categories.deletedAt));
  return rows
    .filter((c) => !c.hidden && (c.kind === 'expense' || c.kind === 'income') && (!kind || c.kind === kind))
    .filter((c) => !['adjustment', 'transfer', 'goal_contribution'].includes(c.key ?? ''))
    .slice(0, 80)
    .map((c) => ({ key: c.key ?? c.id, name: c.name, id: c.id }));
}

export const AI_FAILURE_TEXT: Record<AiFailure, string> = {
  off: 'AI şu an kullanılamıyor.',
  busy: 'AI şu an çok yoğun, yaklaşık bir dakika sonra tekrar dener misin?',
  quota: 'Bu ayki AI hakkın doldu.',
  premium: 'Bu özellik Premium ile açılıyor.',
  offline: 'İnternet bağlantısı yok.',
  fallback: 'AI bu sefer anlayamadı.',
  error: 'AI isteği başarısız oldu.',
};
