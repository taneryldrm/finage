import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useDb } from '@/db/provider';
import { syncPrices } from './price-sync';

/** Refreshes asset prices on launch and whenever the app comes back to the foreground (throttled to every 15 min). */
export function PriceSync() {
  const d = useDb();
  useEffect(() => {
    syncPrices(d);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && syncPrices(d));
    return () => sub.remove();
  }, [d]);
  return null;
}
