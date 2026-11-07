import * as SecureStore from 'expo-secure-store';

import { uuidv7 } from './id';

/** Anonymous install id for quota / rate limiting on the server (docs/05 §8). No personal data. */
const KEY = 'finage.install.id';
let cached: string | null = null;

export async function getInstallId(): Promise<string> {
  if (cached) return cached;
  cached = await SecureStore.getItemAsync(KEY);
  if (!cached) {
    cached = uuidv7();
    await SecureStore.setItemAsync(KEY, cached, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY });
  }
  return cached;
}

/** "Tüm verileri sil" also forgets the install id, so nothing links the old and new installs. */
export async function resetInstallId() {
  cached = null;
  await SecureStore.deleteItemAsync(KEY);
}
