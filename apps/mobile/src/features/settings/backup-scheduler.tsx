import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { createBackupFile, pruneBackups } from '@/platform/backup';
import { useSetting } from './use-setting';

const DAY_MS = 20 * 60 * 60 * 1000; // ~daily, tolerant of slightly earlier closes

/** Automatic encrypted backup when the app goes to the background (Ayarlar → Yedekleme → Otomatik yedekleme). */
export function BackupScheduler() {
  const [b, setB] = useSetting('backup');
  const latest = useRef(b);
  latest.current = b;
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (s) => {
      const cur = latest.current;
      if (s !== 'background' || !cur.auto) return;
      if (cur.lastAt && Date.now() - new Date(cur.lastAt).getTime() < DAY_MS) return;
      try {
        const file = await createBackupFile();
        pruneBackups(3);
        await setB({ ...cur, lastAt: new Date().toISOString(), lastSize: file.size ?? null });
      } catch {
        // Next background event retries.
      }
    });
    return () => sub.remove();
  }, [setB]);
  return null;
}
