import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import type { DB } from '@/db/client';
import { useDb } from '@/db/provider';
import { appSettings } from '@/db/schema';

/** Key-value settings (docs/07 app_settings). */
export const SETTING_DEFAULTS = {
  theme: 'system' as 'system' | 'light' | 'dark',
  haptics: true,
  /** Home layout: whole period (month) or one day at a time, swiping left/right between days. */
  home_view: 'month' as 'month' | 'day',
  notifications: { weekly: true, daily: false, limits: true, cardDue: true, subs: true, recurring: true, debts: true, quiet: ['23:00', '08:00'] as [string, string] },
  app_lock: { on: false, method: 'biometric' as 'biometric' | 'pin', blurInBackground: true },
  backup: { auto: true, lastAt: null as string | null, lastSize: null as number | null, recoveryConfirmed: false },
  privacy: { ai: true, analytics: true, crash: true },
  /** Limit alerts already shown: `${limitId}:${80|100}` → periodKey. */
  notif_fired: {} as Record<string, string>,
  /** Coach lens ratings: `${categoryKey}:${periodFrom}` → 1 (useful) / -1 (not useful). */
  lens_feedback: {} as Record<string, number>,
  /** In-app rating prompt (features/review): when the OS sheet was last requested. */
  review_prompt: { lastAt: null as string | null },
};
type Key = keyof typeof SETTING_DEFAULTS;

export async function setSetting<K extends Key>(d: DB, key: K, value: (typeof SETTING_DEFAULTS)[K]) {
  await d.insert(appSettings).values({ key, value }).onConflictDoUpdate({ target: appSettings.key, set: { value } });
}

export function useSetting<K extends Key>(key: K): [(typeof SETTING_DEFAULTS)[K], (v: (typeof SETTING_DEFAULTS)[K]) => Promise<void>] {
  const d = useDb();
  const { data } = useLiveQuery(d.select().from(appSettings).where(eq(appSettings.key, key)), [key]);
  const def = SETTING_DEFAULTS[key];
  const raw = data[0]?.value as (typeof SETTING_DEFAULTS)[K] | undefined;
  const value = (raw && typeof def === 'object' && !Array.isArray(def) ? { ...def, ...(raw as object) } : (raw ?? def)) as (typeof SETTING_DEFAULTS)[K];
  return [value, (v) => setSetting(d, key, v)];
}
