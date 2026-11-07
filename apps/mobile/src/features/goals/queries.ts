import { asc, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDb } from '@/db/provider';
import { goalContributions, goals } from '@/db/schema';
import { MONTHS, fromLocalDate } from '@/domain/period';
import { useWalletsWithBalance } from '@/features/wallets/queries';

export type GoalView = typeof goals.$inferSelect & {
  saved: number;
  contributions: (typeof goalContributions.$inferSelect)[];
  monthlyNeeded: number | null;
  monthlyPace: number;
  eta: Date | null;
  onTrack: boolean;
  walletName: string | null;
};

const monthsBetween = (a: Date, b: Date) => (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
export const monthYear = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

export function useGoals(): GoalView[] {
  const d = useDb();
  const ws = useWalletsWithBalance();
  const { data: rows } = useLiveQuery(d.select().from(goals).where(isNull(goals.deletedAt)).orderBy(asc(goals.createdAt)));
  const { data: cs } = useLiveQuery(d.select().from(goalContributions).where(isNull(goalContributions.deletedAt)).orderBy(asc(goalContributions.localDate)));
  const now = new Date();
  return rows.map((g) => {
    const contributions = cs.filter((c) => c.goalId === g.id).reverse();
    const linked = g.linkedWalletId ? ws.find((w) => w.id === g.linkedWalletId) : undefined;
    const saved = linked ? Math.max(0, linked.balance) : contributions.reduce((s, c) => s + c.amountMinor, 0);
    const remaining = Math.max(0, g.targetMinor - saved);
    const target = g.targetDate ? fromLocalDate(g.targetDate) : null;
    const monthsLeft = target ? Math.max(1, monthsBetween(now, target)) : null;
    const first = contributions[contributions.length - 1];
    const months = first ? Math.max(1, monthsBetween(fromLocalDate(first.localDate), now) + 1) : 1;
    const monthlyPace = Math.round(saved / months);
    const eta = remaining === 0 ? now : monthlyPace > 0 ? new Date(now.getFullYear(), now.getMonth() + Math.ceil(remaining / monthlyPace), 1) : null;
    return {
      ...g,
      saved,
      contributions,
      monthlyNeeded: monthsLeft ? Math.ceil(remaining / monthsLeft / 10000) * 10000 : null,
      monthlyPace,
      eta,
      onTrack: !!target && !!eta && eta <= target,
      walletName: linked?.name ?? null,
    };
  });
}
