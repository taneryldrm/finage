import * as Crypto from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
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

export type BackupInfo = { transactions: number; wallets: number; goals: number; lastEntry: string | null; size: number | null };
export type OpenResult = { ok: true; info: BackupInfo; code: string } | { ok: false; reason: 'need_code' | 'wrong_code' | 'not_backup' };

const pathOf = (uri: string) => decodeURIComponent(uri.replace('file://', ''));
const esc = (s: string) => s.replace(/'/g, "''");

/** Copies a picked backup (may be a content:// uri) into the cache so SQLite can attach it. */
export function stageBackup(picked: File) {
  const dest = new File(Paths.cache, 'restore.finage');
  if (dest.exists) dest.delete();
  picked.copy(dest);
  return dest;
}

function withBackup<T>(path: string, key: string, fn: (db: ReturnType<typeof rawDb>) => T): T {
  const db = rawDb();
  db.execSync(`ATTACH DATABASE '${esc(path)}' AS bk KEY "x'${key}'";`);
  try {
    return fn(db);
  } finally {
    db.execSync('DETACH DATABASE bk;');
  }
}

/** Opens a backup with the typed code, or with this device's stored code when none is typed. */
export async function openBackup(file: File, typedCode?: string): Promise<OpenResult> {
  const code = (typedCode ?? '').replace(/-/g, '').toUpperCase() || (await SecureStore.getItemAsync(CODE_KEY)) || '';
  if (!code) return { ok: false, reason: 'need_code' };
  const key = await keyFromCode(code);
  try {
    const info = withBackup(pathOf(file.uri), key, (db) => {
      const n = (t: string) => db.getFirstSync<{ n: number }>(`SELECT count(*) AS n FROM bk.${t} WHERE deleted_at IS NULL`)?.n ?? 0;
      const today = new Date().toISOString().slice(0, 10);
      const last = db.getFirstSync<{ d: string | null }>('SELECT max(local_date) AS d FROM bk.transactions WHERE deleted_at IS NULL AND local_date <= ?', [today])?.d ?? null;
      return { transactions: n('transactions'), wallets: n('wallets'), goals: n('goals'), lastEntry: last, size: file.size ?? null };
    });
    return { ok: true, info, code };
  } catch (e) {
    const msg = String(e);
    return { ok: false, reason: /no such table/.test(msg) ? 'not_backup' : typedCode ? 'wrong_code' : 'need_code' };
  }
}

/**
 * Replaces every local table with the backup's rows (column intersection, so an older backup still restores),
 * then keeps the backup's recovery code so future backups open with the same code.
 */
export async function restoreBackup(file: File, code: string) {
  const key = await keyFromCode(code);
  withBackup(pathOf(file.uri), key, (db) => {
    const tables = db
      .getAllSync<{ name: string }>("SELECT name FROM bk.sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '__drizzle%'")
      .map((t) => t.name)
      .filter((t) => db.getFirstSync(`SELECT name FROM main.sqlite_master WHERE type='table' AND name = ?`, [t]));
    db.execSync('PRAGMA foreign_keys = OFF;');
    db.execSync('BEGIN;');
    try {
      for (const t of tables) {
        const mainCols = new Set(db.getAllSync<{ name: string }>(`PRAGMA main.table_info("${t}")`).map((c) => c.name));
        const cols = db.getAllSync<{ name: string }>(`PRAGMA bk.table_info("${t}")`).map((c) => c.name).filter((c) => mainCols.has(c));
        const list = cols.map((c) => `"${c}"`).join(', ');
        db.execSync(`DELETE FROM main."${t}";`);
        if (cols.length) db.execSync(`INSERT INTO main."${t}" (${list}) SELECT ${list} FROM bk."${t}";`);
      }
      db.execSync('COMMIT;');
    } catch (e) {
      db.execSync('ROLLBACK;');
      throw e;
    } finally {
      db.execSync('PRAGMA foreign_keys = ON;');
    }
  });
  await SecureStore.setItemAsync(CODE_KEY, code, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK });
  if (file.exists) file.delete();
}

/** Backups written on this phone (the app's documents folder is included in Android/iOS device backup). Newest first. */
export function listLocalBackups(): File[] {
  return new Directory(Paths.document)
    .list()
    .filter((x): x is File => x instanceof File && /^finage-yedek-.*\.finage$/.test(x.name))
    .sort((a, b) => b.name.localeCompare(a.name));
}

export function pruneBackups(keep = 3) {
  for (const f of listLocalBackups().slice(keep)) f.delete();
}

export function deleteLocalBackups() {
  for (const f of listLocalBackups()) f.delete();
}
