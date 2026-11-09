import Constants from 'expo-constants';

import { api } from '@/lib/api';

/** "1.10.0" > "1.9.3" — numeric segment compare. */
export function olderThan(current: string, min: string) {
  const a = current.split('.').map(Number);
  const b = min.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x < y;
  }
  return false;
}

/** True when the server says this build is no longer supported (SYS-04). Offline → never blocks. */
export async function mustUpdate(): Promise<boolean> {
  try {
    const h = await api<{ minAppVersion?: string | null }>('/health', undefined, { timeoutMs: 2500 });
    const current = Constants.expoConfig?.version ?? '0.0.0';
    return !!h.minAppVersion && olderThan(current, h.minAppVersion);
  } catch {
    return false;
  }
}
