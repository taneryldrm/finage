import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import * as schema from './schema';

const KEY_NAME = 'finage.db.key';
const DB_NAME = 'finage.db';

/** 256-bit random key, stored in Keychain/Keystore, this device only, available after first unlock (docs/06 §3). */
async function getOrCreateKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY_NAME);
  if (existing) return existing;
  const bytes = Crypto.getRandomBytes(32);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  await SecureStore.setItemAsync(KEY_NAME, hex, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
  return hex;
}

let sqlite: SQLiteDatabase | null = null;
let database: ReturnType<typeof drizzle<typeof schema>> | null = null;

export async function openDatabase() {
  if (database) return database;
  const key = await getOrCreateKey();
  sqlite = openDatabaseSync(DB_NAME, { enableChangeListener: true });
  sqlite.execSync(`PRAGMA key = "x'${key}'";`);
  sqlite.execSync('PRAGMA journal_mode = WAL;');
  sqlite.execSync('PRAGMA foreign_keys = ON;');
  database = drizzle(sqlite, { schema });
  return database;
}

export function rawDb() {
  if (!sqlite) throw new Error('Database not opened yet');
  return sqlite;
}

export function db() {
  if (!database) throw new Error('Database not opened yet');
  return database;
}

export type DB = ReturnType<typeof db>;
