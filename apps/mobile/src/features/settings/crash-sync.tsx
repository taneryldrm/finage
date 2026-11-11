import { useEffect } from 'react';

import { setCrashReporting } from '@/lib/sentry';
import { useSetting } from './use-setting';

/** Keeps crash reporting in step with Ayarlar → AI ve gizlilik → "Çökme raporları" (SET-07). */
export function CrashSync() {
  const [privacy] = useSetting('privacy');
  useEffect(() => setCrashReporting(privacy.crash), [privacy.crash]);
  return null;
}
