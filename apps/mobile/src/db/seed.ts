import { DEFAULT_CATEGORIES } from '@/domain/categories';
import { uuidv7 } from '@/lib/id';
import type { DB } from './client';
import { categories, profile, wallets } from './schema';

/** First-launch data: profile row, default categories (FR-CAT-01) and a "Nakit" wallet. Idempotent. */
export async function seedIfEmpty(d: DB) {
  const existing = await d.select({ id: profile.id }).from(profile).limit(1);
  if (existing.length) return;
  await d.transaction(async (tx) => {
    await tx.insert(profile).values({ id: 'me' });
    await tx.insert(categories).values(
      DEFAULT_CATEGORIES.map((c, i) => ({ id: uuidv7(), kind: c.kind, systemKey: c.key, name: c.name, sortOrder: i })),
    );
    await tx.insert(categories).values(
      (['adjustment', 'transfer', 'goal_contribution'] as const).map((k) => ({
        id: uuidv7(),
        kind: 'expense' as const,
        systemKey: k,
        name: k,
        isHidden: true,
      })),
    );
    await tx.insert(wallets).values({ id: uuidv7(), name: 'Nakit', type: 'cash', sortOrder: 0 });
  });
}
