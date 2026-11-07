import * as Crypto from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

import { rawDb } from '@/db/client';

/**
 * Encrypted backup (docs/06 §3.1). The DB is re-encrypted with a key derived from the 24-char recovery code
 * using SQLCipher's sqlcipher_export, so the file is useless without the code.
 */
const CODE_KEY = 'finage.recovery.code';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I

export async function getOrCreateRecoveryCode() {
  const existing = await SecureStore.getItemAsync(CODE_KEY);
  if (existing) return existing;
  const bytes = Crypto.getRandomBytes(24);
  const code = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
  await SecureStore.setItemAsync(CODE_KEY, code, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK });
  return code;
}

export const formatCode = (c: string) => c.replace(/(.{4})(?=.)/g, '$1-');

async function keyFromCode(code: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `finage-backup-v1:${code.replace(/-/g, '').toUpperCase()}`);
}

/** Writes an encrypted backup file and returns it (share it to iCloud Drive / Files / Google Drive). */
export async function createBackupFile() {
  const code = await getOrCreateRecoveryCode();
  const key = await keyFromCode(code);
  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.document, `finage-yedek-${stamp}.finage`);
  if (file.exists) file.delete();
  const db = rawDb();
  db.execSync(`ATTACH DATABASE '${file.uri.replace('file://', '')}' AS backup KEY "x'${key}'";`);
  try {
    db.execSync(`SELECT sqlcipher_export('backup');`);
  } finally {
    db.execSync('DETACH DATABASE backup;');
  }
  return file;
}
