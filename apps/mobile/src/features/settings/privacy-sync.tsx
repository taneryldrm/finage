import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useDb } from '@/db/provider';
import { appSettings } from '@/db/schema';
import { setAnalytics, track } from '@/lib/analytics';
import { setCrashReporting } from '@/lib/sentry';
import { SETTING_DEFAULTS } from './use-setting';

const RETURN_AFTER_MS = 5 * 60 * 1000;

/**
 * Keeps Sentry and PostHog in step with Ayarlar → AI ve gizlilik (SET-07): "Çökme raporları", "Anonim kullanım
 * verisi". Waits for the stored row so a user who opted out never sends anything, not even the launch event.
 */
export function PrivacySync() {
  const d = useDb();
  const { data, updatedAt } = useLiveQuery(d.select().from(appSettings).where(eq(appSettings.key, 'privacy')));
  const loaded = updatedAt !== undefined;
  const privacy = { ...SETTING_DEFAULTS.privacy, ...((data[0]?.value as object | undefined) ?? {}) };

  useEffect(() => {
    if (loaded) setCrashReporting(privacy.crash);
  }, [loaded, privacy.crash]);
  useEffect(() => {
    if (loaded) setAnalytics(privacy.analytics);
  }, [loaded, privacy.analytics]);

  useEffect(() => {
    track({ name: 'app_opened' }); // queued until the setting is known; dropped if analytics is off
    // Store sheets, permission and biometric prompts briefly background the app; only a real return counts.
    let leftAt = 0;
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') leftAt = Date.now();
      else if (s === 'active' && leftAt && Date.now() - leftAt >= RETURN_AFTER_MS) track({ name: 'app_opened' });
    });
    return () => sub.remove();
  }, []);
  return null;
}
