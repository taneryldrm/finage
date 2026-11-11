import { useEffect } from 'react';
import { AppState } from 'react-native';

import { initPurchases, refreshPurchases } from './purchases';

/** Starts RevenueCat once and re-checks the entitlement whenever the app returns to the foreground. */
export function PurchasesHost() {
  useEffect(() => {
    initPurchases();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refreshPurchases());
    return () => sub.remove();
  }, []);
  return null;
}
