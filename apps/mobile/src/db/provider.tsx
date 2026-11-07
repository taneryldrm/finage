import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import migrations from '../../drizzle/migrations';
import { openDatabase, type DB } from './client';
import { runRecurring } from '@/features/recurring/processor';
import { seedIfEmpty } from './seed';

const DbContext = createContext<DB | null>(null);

function Migrate({ database, children }: { database: DB; children: ReactNode }) {
  const { success, error } = useMigrations(database, migrations);
  const [seeded, setSeeded] = useState(false);
  useEffect(() => {
    if (success)
      seedIfEmpty(database)
        .then(() => runRecurring(database))
        .catch(() => {})
        .finally(() => setSeeded(true));
  }, [success, database]);
  if (error) throw error;
  if (!seeded) return null;
  return <DbContext.Provider value={database}>{children}</DbContext.Provider>;
}

/** Opens the encrypted DB, runs migrations and seeds before rendering children. */
export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [database, setDatabase] = useState<DB | null>(null);
  useEffect(() => {
    openDatabase().then(setDatabase);
  }, []);
  if (!database) return null;
  return <Migrate database={database}>{children}</Migrate>;
}

export function useDb() {
  const d = useContext(DbContext);
  if (!d) throw new Error('useDb outside DatabaseProvider');
  return d;
}
